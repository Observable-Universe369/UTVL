import React, {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { WebView } from 'react-native-webview';

const APP_ORIGIN =
  'https://utvl-edge-api.irraakfinance.workers.dev';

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
        <meta charset="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1"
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

          iframe {
            width: 100%;
            height: 100%;
            border: 0;
          }
        </style>
      </head>

      <body>
        <div id="player"></div>

        <script>
          const VIDEO_ID = ${safeVideoId};
          const APP_ORIGIN = '${APP_ORIGIN}';

          let player = null;
          let progressTimer = null;

          function send(type, data = {}) {
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(
                JSON.stringify({ type, ...data })
              );
            }
          }

          function stopProgressTracking() {
            if (progressTimer !== null) {
              clearInterval(progressTimer);
              progressTimer = null;
            }
          }

          function startProgressTracking() {
            stopProgressTracking();

            progressTimer = setInterval(() => {
              if (!player || !player.getDuration) return;

              try {
                send('progress', {
                  currentTime: player.getCurrentTime() || 0,
                  duration: player.getDuration() || 0
                });
              } catch (error) {
                stopProgressTracking();
              }
            }, 5000);
          }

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
                enablejsapi: 1,
                origin: APP_ORIGIN
              },

              events: {
                onReady: function() {
                  send('ready', {
                    duration: player.getDuration() || 0
                  });

                  startProgressTracking();

                  // Request playback immediately after initialization.
                  player.playVideo();
                },

                onStateChange: function(event) {
                  const states = {
                    '-1': 'unstarted',
                    '0': 'ended',
                    '1': 'playing',
                    '2': 'paused',
                    '3': 'buffering',
                    '5': 'unstarted'
                  };

                  send('state', {
                    state: states[event.data] || 'unstarted'
                  });
                },

                onError: function(event) {
                  stopProgressTracking();

                  send('error', {
                    errorCode: event.data
                  });
                }
              }
            });
          }

          const script = document.createElement('script');

          script.src =
            'https://www.youtube.com/iframe_api';

          script.onerror = function() {
            send('error', {
              errorCode: -1
            });
          };

          document.head.appendChild(script);

          window.addEventListener('beforeunload', function() {
            stopProgressTracking();

            if (player && player.destroy) {
              player.destroy();
            }
          });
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

  const validVideoId = /^[a-zA-Z0-9_-]{11}$/.test(videoId);

  useEffect(() => {
    setReady(false);
    setPlayerState('unstarted');
  }, [videoId]);

  const handleMessage = useCallback(
    (event: any) => {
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
              data.currentTime ?? 0,
              data.duration ?? 0
            );
            break;

          case 'error': {
            setReady(true);
            setPlayerState('error');

            const messages: Record<number, string> = {
              2: 'Invalid video request.',
              5: 'This video cannot be played in the HTML5 player.',
              100: 'This video is unavailable or private.',
              101: 'The video owner does not allow embedded playback.',
              150: 'The video owner does not allow embedded playback.',
              153: 'YouTube could not identify the embedding application.',
              [-1]: 'Unable to load the YouTube player.',
            };

            onError?.(
              messages[data.errorCode ?? -1] ??
                \`YouTube playback error (\${data.errorCode}).\`
            );

            break;
          }

          default:
            break;
        }
      } catch {
        onError?.('Invalid player communication message.');
      }
    },
    [onReady, onStateChange, onProgress, onError]
  );

  if (!validVideoId) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>
          Invalid YouTube video ID.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        key={videoId}
        source={{
          html: createPlayerHtml(videoId),
          baseUrl: APP_ORIGIN + '/',
        }}
        style={styles.webView}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        allowsFullscreenVideo
        mixedContentMode="never"
        originWhitelist={['https://*', 'http://*']}
        onMessage={handleMessage}
        onError={() => {
          setReady(true);
          setPlayerState('error');
          onError?.('Unable to load the YouTube player.');
        }}
      />

      {!ready && playerState !== 'error' && (
        <View style={styles.loading}>
          <ActivityIndicator color="#FFFFFF" size="large" />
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
    fontSize: 13,
    marginTop: 12,
  },
  error: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#111111',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 13,
    textAlign: 'center',
  },
});
