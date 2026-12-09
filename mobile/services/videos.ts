
const API_BASE_URL =
  'https://utvl-edge-api.irraakfinance.workers.dev';

export interface UTVLVideo {
  video_id: string;
  source: string;
  source_url: string;
  title: string;
  published_at: string | null;
  description: string | null;
  channel_name: string | null;
  category: string | null;
  thumbnail_url: string | null;
  duration_seconds: number | null;
  approved: boolean;
  featured: boolean;
  usefulness_score: number;
  quality_score: number;
  relevance_score: number;
  topics: string[];
  language: string | null;
  save_count: number;
  useful_count: number;
  not_useful_count: number;
  discovered_at: string | null;
  updated_at: string | null;
}

interface VideoFeedResponse {
  success: boolean;
  service: string;
  count: number;
  videos: UTVLVideo[];
  error?: string;
}

export async function getVideos(
  limit: number = 20
): Promise<UTVLVideo[]> {
  const safeLimit = Math.min(50, Math.max(1, limit));

  const response = await fetch(
    `${API_BASE_URL}/api/videos?limit=${safeLimit}`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `Video feed request failed (${response.status})`
    );
  }

  const data: VideoFeedResponse = await response.json();

  if (!data.success || !Array.isArray(data.videos)) {
    throw new Error(
      data.error || 'Invalid video feed response'
    );
  }

  return data.videos.filter(
    (video) => video.approved === true
  );
}

export function formatDuration(
  seconds: number | null
): string {
  if (
    seconds === null ||
    !Number.isFinite(seconds) ||
    seconds < 0
  ) {
    return '';
  }

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(
      remainingSeconds
    ).padStart(2, '0')}`;
  }

  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

