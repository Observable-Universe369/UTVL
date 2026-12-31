
import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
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

// Work around WebView type-resolution incompatibility.
// The runtime component remains the official WebView.
const NativeWebView =
  WebView as unknown as React.ComponentType<any>;

// YouTube mobile WebView identity.
// Must match the Android application ID.
const APP_ORIGIN =
  'https://com.anonymous.utvlmobilegenerated';

const COLORS = {
  background: '#000000',
  text: '#FFFFFF',
  secondary: '#929292',
  error: '#FF6666',
  border: '#252525',
};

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
  | {
      type: 'progress';
      currentTime: number;
      duration: number;
    }
  | {
      type: 'error';
      code: number;
      message: string;
    };

type Props = {
  videoId: string;
  onReady?: () => void;
  onStateChange?: (state: PlayerState) => void;
  onProgress?: (
    currentTime: number,
    duration: number
  ) => void;
  onError?: (code: number, message: string) => void;
};

function createPlayerHtml(videoId: string): string {
  const safeId = JSON.stringify(videoId);
  const safeOrigin = JSON.stringify(APP_ORIGIN);

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<meta name="viewport"
content="width=device-width,initial-scale=1,maximum-scale=1"/>
<meta name="referrer" content="strict-origin-when-cross-origin"/>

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
  border: 0;
}
</style>
</head>

<body>
<div id="player"></div>

<script>
(function () {
  'use strict';

  const VIDEO_ID = ${safeId};
  const APP_ORIGIN = ${safeOrigin};

  let player = null;
  let progressTimer = null;
  let initializationTimer = null;
  let destroyed = false;
  let readySent = false;
  let errorSent = false;

  function send(data) {
    if (destroyed) return;

    try {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(
          JSON.stringify(data)
        );
      }
    } catch (_) {}
  }

  function stopProgress() {
    if (progressTimer !== null) {
      clearInterval(progressTimer);
      progressTimer = null;
    }
  }

  function startProgress() {
    stopProgress();

    progressTimer = setInterval(function () {
      if (!player || destroyed) return;

      try {
        send({
          type: 'progress',
          currentTime: player.getCurrentTime() || 0,
          duration: player.getDuration() || 0
        });
      } catch (_) {
        stopProgress();
      }
    }, 2000);
  }

  function fail(code, message) {
    if (errorSent || destroyed) return;

    errorSent = true;
    stopProgress();

    send({
      type: 'error',
      code: code,
      message: message
    });
  }

  window.onYouTubeIframeAPIReady = function () {
    if (destroyed || player) return;

    try {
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
          onReady: function () {
            if (destroyed || readySent) return;

            readySent = true;

            if (initializationTimer !== null) {
              clearTimeout(initializationTimer);
              initializationTimer = null;
            }

            send({ type: 'ready' });
          },

          onStateChange: function (event) {
            const states = {
              '-1': 'unstarted',
              '0': 'ended',
              '1': 'playing',
              '2': 'paused',
              '3': 'buffering',
              '5': 'unstarted'
            };

            const state =
              states[String(event.data)] || 'unstarted';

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
            const messages = {
              2: 'Invalid YouTube video ID.',
              5: 'YouTube HTML5 playback error.',
              100: 'Video unavailable or private.',
              101: 'Video owner has disabled embedding.',
              150: 'Video owner has disabled embedding.',
              153: 'YouTube could not verify the embedding application.'
            };

            fail(
              event.data,
              messages[event.data] ||
                'YouTube playback failed.'
            );
          }
        }
      });
    } catch (_) {
      fail(-1, 'Player initialization failed.');
    }
  };

  initializationTimer = setTimeout(function () {
    if (!readySent && !destroyed) {
      fail(-4, 'YouTube player initialization timed out.');
    }
  }, 25000);

  const api = document.createElement('script');

  api.src = 'https://www.youtube.com/iframe_api';

  api.onerror = function () {
    fail(-1, 'Unable to load YouTube player API.');
  };

  document.head.appendChild(api);

  window.addEventListener('beforeunload', function () {
    destroyed = true;
    stopProgress();

    if (initializationTimer !== null) {
      clearTimeout(initializationTimer);
    }

    if (player && player.destroy) {
      try {
        player.destroy();
      } catch (_) {}
    }
  });

})();
</script>
</body>
</html>`;
}

function YouTubePlayerComponent({
  videoId,
  onReady,
  onStateChange,
  onProgress,
  onError,
}: Props) {
  const webViewRef = useRef<any>(null);

  const [ready, setReady] = useState(false);
  const [loadingError, setLoadingError] =
    useState<string | null>(null);

  const validVideoId =
    /^[a-zA-Z0-9_-]{11}$/.test(videoId);

  const html = useMemo(
    () => createPlayerHtml(videoId),
    [videoId]
  );

  useEffect(() => {
    setReady(false);
    setLoadingError(null);

    return () => {
      webViewRef.current = null;
    };
  }, [videoId]);

  const handleMessage = useCallback(
    (event: any) => {
      try {
        const data = JSON.parse(
          event.nativeEvent.data
        ) as PlayerEvent;

        switch (data.type) {
          case 'ready':
            setReady(true);
            setLoadingError(null);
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
            setReady(true);
            setLoadingError(data.message);
            onStateChange?.('error');
            onError?.(data.code, data.message);
            break;
        }
      } catch {
        const message = 'Invalid player communication.';

        setLoadingError(message);
        onError?.(-5, message);
      }
    },
    [onReady, onStateChange, onProgress, onError]
  );

  const handleWebViewError = useCallback(() => {
    const message = 'Unable to load the video player.';

    setReady(true);
    setLoadingError(message);
    onError?.(-2, message);
  }, [onError]);

  if (!validVideoId) {
    return (
      <View style={styles.message}>
        <Text style={styles.error}>
          Invalid YouTube video ID.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <NativeWebView
        ref={webViewRef}
        key={videoId}
        source={{
          html,
          baseUrl: APP_ORIGIN + '/',
        }}
        style={styles.webview}
        containerStyle={styles.webview}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        allowsFullscreenVideo={true}
        mixedContentMode="always"
        originWhitelist={['*']}
        onMessage={handleMessage}
        onError={handleWebViewError}
        onHttpError={handleWebViewError}
        setSupportMultipleWindows={false}
        javaScriptCanOpenWindowsAutomatically={false}
        cacheEnabled={true}
        pullToRefreshEnabled={false}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        bounces={false}
        overScrollMode="never"
        scrollEnabled={false}
        startInLoadingState={false}
      />

      {!ready && !loadingError && (
        <View
          pointerEvents="none"
          style={styles.loading}
        >
          <ActivityIndicator
            size="large"
            color={COLORS.text}
          />

          <Text style={styles.loadingText}>
            Preparing your video...
          </Text>
        </View>
      )}

      {!!loadingError && (
        <View style={styles.errorOverlay}>
          <Text style={styles.error}>
            {loadingError}
          </Text>
        </View>
      )}
    </View>
  );
}

export default memo(YouTubePlayerComponent);

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: COLORS.background,
    overflow: 'hidden',
  },

  webview: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  loading: {
    ...StyleSheet.absoluteFill,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    color: COLORS.secondary,
    fontSize: 13,
    marginTop: 12,
  },

  errorOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },

  message: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  error: {
    color: COLORS.error,
    fontSize: 13,
    textAlign: 'center',
  },
});
