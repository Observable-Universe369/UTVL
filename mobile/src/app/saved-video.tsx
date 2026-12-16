
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@utvl/saved-videos/v1';

export type SavedVideo = {
  id: string;
  title: string;
  channel: string;
  description: string;
  thumbnail: string;
  savedAt: number;
};

type SavedVideoInput = Omit<SavedVideo, 'savedAt'>;

type Listener = (videos: SavedVideo[]) => void;

const listeners = new Set<Listener>();

let writeQueue: Promise<void> = Promise.resolve();

async function readStorage(): Promise<SavedVideo[]> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);

  if (!stored) return [];

  try {
    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is SavedVideo =>
        item !== null &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.savedAt === 'number'
    );
  } catch {
    return [];
  }
}

function notifyListeners(videos: SavedVideo[]) {
  listeners.forEach((listener) => {
    listener(videos);
  });
}

async function updateStorage(
  updater: (videos: SavedVideo[]) => SavedVideo[]
): Promise<SavedVideo[]> {
  let result: SavedVideo[] = [];

  const operation = writeQueue.then(async () => {
    const current = await readStorage();
    result = updater(current);

    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(result)
    );

    notifyListeners(result);
  });

  writeQueue = operation.catch(() => undefined);

  await operation;

  return result;
}

export async function getSavedVideos(): Promise<SavedVideo[]> {
  await writeQueue;
  return readStorage();
}

export async function isVideoSaved(id: string): Promise<boolean> {
  if (!id) return false;

  const videos = await getSavedVideos();

  return videos.some((video) => video.id === id);
}

export async function saveVideo(
  video: SavedVideoInput
): Promise<void> {
  if (!video.id) {
    throw new Error('A valid video ID is required.');
  }

  await updateStorage((videos) => {
    const existing = videos.find(
      (item) => item.id === video.id
    );

    if (existing) return videos;

    return [
      {
        ...video,
        savedAt: Date.now(),
      },
      ...videos,
    ];
  });
}

export async function removeSavedVideo(
  id: string
): Promise<void> {
  await updateStorage((videos) =>
    videos.filter((video) => video.id !== id)
  );
}

export function subscribeSavedVideos(
  listener: Listener
): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}
