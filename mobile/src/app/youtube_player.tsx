
import React, { useCallback, useMemo, useRef } from 'react';

import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { WebView } from 'react-native-webview';

const APP_ORIGIN = 'https://utvl-edge-api.irraakfinance.workers.dev';

type PlayerState =
  | 'unstarted'
  | 'playing'
  | 'paused'
  | 'buffering'
  | 'ended'
  | 'error';

type PlayerEvent =
  | { type: 'ready' }
  | { type: 'state'; state: PlayerState }
  | { type: 'progress'; currentTime: number; duration: number }
  | { type: 'error'; code: number; message?: string };

type YouTubePlayerProps = {
  videoId: string;
  onReady?: () => void;
  onStateChange?: (state: PlayerState) => void;
  onProgress?: (currentTime: number, duration: number) => void;
  onError?: (code: number, message: string) => void;
};

function createPlayerHtml(videoId: string) {
  const safeVideoId = JSON.stringify(videoId);

  return `<!DOCTYPE html>
<html>
<head>
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1, maximum-scale=1"
  />
  <meta name="referrer" content="strict-origin-when-cross-origin" />
  <meta charset="utf-8" />

  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #000;
    }

    #player {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }

    iframe {
      width: 100%;
      height: 100%;
    }
  </style>
</head>

<body>
  <div id="player"></div>

  <script>
    const VIDEO_ID = ${safeVideoId};

    let player = null;
    let progressTimer = null;

    function send(data) {
      if (
        window.ReactNativeWebView &&
        window.ReactNativeWebView.postMessage
      ) {
        window.ReactNativeWebView.postMessage(
          JSON.stringify(data)
        );
      }
    }

    function stopProgress() {
      if (progressTimer) {
        clearInterval(progressTimer);
        progressTimer = null;
      }
    }

    function startProgress() {
      stopProgress();

      progressTimer = setInterval(() => {
        if (!player || !player.getCurrentTime) return;

        send({
          type: 'progress',
          currentTime: player.getCurrentTime() || 0,
          duration: player.getDuration() || 0
        });
      }, 1000);
    }

    function onYouTubeIframeAPIReady() {
      player = new YT.Player('player', {
        videoId: VIDEO_ID,

        playerVars: {
          autoplay: 1,
          controls: 1,
          playsinline: 1,
          rel: 0,
          enablejsapi: 1,
          origin: ${JSON.stringify(APP_ORIGIN)}
        },

        events: {
          onReady: function () {
            send({ type: 'ready' });
          },

          onStateChange: function (event) {
            const states = {
              '-1': 'unstarted',
              '0': 'ended',
              '1': 'playing',
              '2': 'paused',
              '3': 'buffering'
            };

            const state = states[String(event.data)] || 'unstarted';

            send({
              type: 'state',
              state: state
            });

            if (event.data === YT.PlayerState.PLAYING) {
              startProgress();
            } else {
              stopProgress();
            }
          },

          onError: function (event) {
            stopProgress();

            const messages = {
              2: 'Invalid YouTube video ID.',
              5: 'The video cannot be played in the HTML5 player.',
              100: 'The video is unavailable or has been removed.',
              101: 'The video owner does not allow embedded playback.',
              150: 'The video owner does not allow embedded playback.',
              153: 'YouTube could not verify the embedding application.'
            };

            send({
              type: 'error',
              code: event.data,
              message: messages[event.data] || 'YouTube playback failed.'
            });
          }
        }
      });
    }

    window.addEventListener('beforeunload', stopProgress);
  </script>

  <script src="https://www.youtube.com/iframe_api"></script>
</body>
</html>`;
}

export function YouTubePlayer({
  videoId,
  onReady,
  onStateChange,
  onProgress,
  onError,
}: YouTubePlayerProps) {
  const webViewRef = useRef<WebView>(null);

  const html = useMemo(
    () => createPlayerHtml(videoId),
    [videoId]
  );

  const handleMessage = useCallback(
    (event: any) => {
      try {
        const data = JSON.parse(event.nativeEvent.data) as PlayerEvent;

        switch (data.type) {
          case 'ready':
            onReady?.();
            break;

          case 'state':
            onStateChange?.(data.state);
            break;

          case 'progress':
            onProgress?.(
              data.currentTime,
              data.duration
            );
            break;

          case 'error':
            onError?.(
              data.code,
              data.message || 'YouTube playback failed.'
            );
            break;
        }
      } catch {
        onError?.(-1, 'Invalid player response.');
      }
    },
    [onReady, onStateChange, onProgress, onError]
  );

  const handleWebViewError = useCallback(() => {
    onError?.(-2, 'The video player could not load.');
  }, [onError]);

  if (!videoId || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>
          Invalid video.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{
          html,
          baseUrl: `${APP_ORIGIN}/`,
        }}
        style={styles.webview}
        containerStyle={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        allowsFullscreenVideo
        mixedContentMode="never"
        originWhitelist={['https://*']}
        onMessage={handleMessage}
        onError={handleWebViewError}
        onHttpError={() => {
          onError?.(-3, 'The player encountered a network error.');
        }}
        setSupportMultipleWindows={false}
        javaScriptCanOpenWindowsAutomatically={false}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator color="#FFFFFF" size="large" />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000000',
    overflow: 'hidden',
  },

  webview: {
    flex: 1,
    backgroundColor: '#000000',
  },

  loading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },

  errorContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },

  errorText: {
    color: '#FFFFFF',
    fontSize: 14,
  },
});
