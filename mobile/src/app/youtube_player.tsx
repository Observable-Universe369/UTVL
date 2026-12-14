
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { WebView } from 'react-native-webview';

type PlayerState =
  | 'unstarted'
  | 'playing'
  | 'paused'
  | 'buffering'
  | 'ended'
  | 'error';

type PlayerEvent = {
  type: string;
  state?: PlayerState;
  currentTime?: number;
  duration?: number;
  errorCode?: number;
};

type Props = {
  videoId: string;
  onReady?: () => void;
  onStateChange?: (state: PlayerState) => void;
  onProgress?: (currentTime: number, duration: number) => void;
  onError?: (message: string) => void;
};

function createPlayerHtml(videoId: string): string {
  const safeVideoId = JSON.stringify(videoId);

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1"
        />
        <meta
          name="referrer"
          content="strict-origin-when-cross-origin"
        />
        <style>
          html, body, #player {
            width: 100%;
            height: 100%;
            margin: 0;
            padding: 0;
            background: #000;
            overflow: hidden;
          }
        </style>
      </head>

      <body>
        <div id="player"></div>

        <script>
          const VIDEO_ID = ${safeVideoId};

          function send(type, data = {}) {
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(
                JSON.stringify({ type, ...data })
              );
            }
          }

          let player;

          function onYouTubeIframeAPIReady() {
            player = new YT.Player('player', {
              width: '100%',
              height: '100%',
              videoId: VIDEO_ID,

              playerVars: {
                autoplay: 1,
                playsinline: 1,
                controls: 1,
                rel: 0,
                enablejsapi: 1
              },

              events: {
                onReady: () => {
                  send('ready', {
                    duration: player.getDuration()
                  });
                  startProgressTracking();
                },

                onStateChange: (event) => {
                  const states = {
                    '-1': 'unstarted',
                    '0': 'ended',
                    '1': 'playing',
                    '2': 'paused',
                    '3': 'buffering'
                  };

                  send('state', {
                    state: states[event.data] || 'unstarted'
                  });
                },

                onError: (event) => {
                  send('error', {
                    errorCode: event.data
                  });
                }
              }
            });
          }

          let progressTimer = null;

          function startProgressTracking() {
            if (progressTimer) {
              clearInterval(progressTimer);
            }

            progressTimer = setInterval(() => {
              if (player && player.getDuration) {
                send('progress', {
                  currentTime: player.getCurrentTime(),
                  duration: player.getDuration()
                });
              }
            }, 5000);
          }

          document.addEventListener('message', handleCommand);
          window.addEventListener('message', handleCommand);

          function handleCommand(event) {
            try {
              const command = JSON.parse(event.data);

              if (!player) return;

              if (command.type === 'play') {
                player.playVideo();
              }

              if (command.type === 'pause') {
                player.pauseVideo();
              }

              if (command.type === 'seek') {
                player.seekTo(command.seconds, true);
              }
            } catch (error) {
              send('bridge_error');
            }
          }

          const script = document.createElement('script');
          script.src = 'https://www.youtube.com/iframe_api';

          document.head.appendChild(script);
        </script>
      </body>
    </html>
  `;
}

export default function YouTubePlayer({
  videoId,
  onReady,
  onStateChange,
  onProgress,
  onError,
}: Props) {
  const [ready, setReady] = useState(false);
  const [playerState, setPlayerState] =
    useState<PlayerState>('unstarted');

  const webViewRef = useRef<WebView>(null);

  const handleMessage = useCallback((event: any) => {
    try {
      const data: PlayerEvent = JSON.parse(
        event.nativeEvent.data
      );

      switch (data.type) {
        case 'ready':
          setReady(true);
          onReady?.();
          break;

        case 'state':
          if (data.state) {
            setPlayerState(data.state);
            onStateChange?.(data.state);
          }
          break;

        case 'progress':
          onProgress?.(
            data.currentTime || 0,
            data.duration || 0
          );
          break;

        case 'error':
          setPlayerState('error');
          onError?.(
            `YouTube playback error: ${data.errorCode}`
          );
          break;

        default:
          break;
      }
    } catch {
      onError?.('Invalid player communication message.');
    }
  }, [onReady, onStateChange, onProgress, onError]);

  useEffect(() => {
    setReady(false);
    setPlayerState('unstarted');
  }, [videoId]);

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        key={videoId}
        source={{
          html: createPlayerHtml(videoId),
          baseUrl: 'https://com.observableuniverse.utvl',
        }}
        style={styles.webView}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        allowsFullscreenVideo
        mixedContentMode="never"
        originWhitelist={['*']}
        onMessage={handleMessage}
        onError={() => {
          onError?.('Unable to load the YouTube player.');
        }}
      />

      {!ready && (
        <View style={styles.loading}>
          <ActivityIndicator color="#FFFFFF" />
          <Text style={styles.loadingText}>
            Loading video...
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000000',
  },
  webView: {
    flex: 1,
    backgroundColor: '#000000',
  },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000000',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 12,
  },
});
