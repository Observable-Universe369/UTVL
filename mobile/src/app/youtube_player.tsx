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
  type: 'ready' | 'state' | 'progress' | 'error';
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

const ERROR_MESSAGES: Record<number, string> = {
  2: 'Invalid video request.',
  5: 'This video cannot be played in the HTML5 player.',
  100: 'This video is unavailable or private.',
  101: 'The video owner does not allow embedded playback.',
  150: 'The video owner does not allow embedded playback.',
  153: 'YouTube could not identify the embedding application.',
  [-1]: 'Unable to load the YouTube player.',
};

function createPlayerHtml(videoId: string): string {
  const safeVideoId = JSON.stringify(videoId);
  const safeOrigin = JSON.stringify(APP_ORIGIN);

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<meta name="referrer" content="strict-origin-when-cross-origin" />

<style>
* {
  box-sizing: border-box;
}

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
(function () {
  'use strict';

  const VIDEO_ID = ${safeVideoId};
  const APP_ORIGIN = ${safeOrigin};

  let player = null;
  let progressTimer = null;
  let destroyed = false;
  let readySent = false;

  function send(type, data) {
    if (destroyed) return;

    try {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(
          JSON.stringify({
            type: type,
            ...(data || {})
          })
        );
      }
    } catch (_) {}
  }

  function stopProgressTracking() {
    if (progressTimer !== null) {
      clearInterval(progressTimer);
      progressTimer = null;
    }
  }

  function startProgressTracking() {
    stopProgressTracking();

    progressTimer = setInterval(function () {
      if (!player || destroyed) return;

      try {
        const duration = player.getDuration() || 0;
        const currentTime = player.getCurrentTime() || 0;

        send('progress', {
          currentTime: currentTime,
          duration: duration
        });
      } catch (_) {
        stopProgressTracking();
      }
    }, 3000);
  }

  function handlePlayerState(event) {
    const states = {
      '-1': 'unstarted',
      '0': 'ended',
      '1': 'playing',
      '2': 'paused',
      '3': 'buffering',
      '5': 'unstarted'
    };

    const state = states[event.data] || 'unstarted';

    send('state', {
      state: state
    });

    if (state === 'playing') {
      startProgressTracking();
    } else {
      stopProgressTracking();
    }
  }

  function handlePlayerError(event) {
    stopProgressTracking();

    send('error', {
      errorCode: event.data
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
          origin: APP_ORIGIN,
          iv_load_policy: 3
        },

        events: {
          onReady: function () {
            if (destroyed || readySent) return;

            readySent = true;

            send('ready', {
              duration: player.getDuration() || 0
            });

            // Playback may still require a user gesture.
            try {
              player.playVideo();
            } catch (_) {}
          },

          onStateChange: handlePlayerState,
          onError: handlePlayerError
        }
      });
    } catch (_) {
      send('error', {
        errorCode: -1
      });
    }
  };

  const script = document.createElement('script');

  script.src = 'https://www.youtube.com/iframe_api';
  script.async = true;

  script.onerror = function () {
    send('error', {
      errorCode: -1
    });
  };

  document.head.appendChild(script);

  window.addEventListener('beforeunload', function () {
    destroyed = true;
    stopProgressTracking();

    if (player && player.destroy) {
      try {
        player.destroy();
      } catch (_) {}
    }

    player = null;
  });
})();
</script>
</body>
</html>`;
}

function YouTubePlayer({
  videoId,
  onReady,
  onStateChange,
  onProgress,
  onError,
}: Props) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const mountedRef = useRef(true);
  const readyRef = useRef(false);
  const errorRef = useRef(false);

  const validVideoId = /^[a-zA-Z0-9_-]{11}$/.test(videoId);

  const html = useMemo(
    () => validVideoId ? createPlayerHtml(videoId) : '',
    [videoId, validVideoId]
  );

  useEffect(() => {
    mountedRef.current = true;
    readyRef.current = false;
    errorRef.current = false;

    setReady(false);
    setFailed(false);

    return () => {
      mountedRef.current = false;
    };
  }, [videoId]);

  const reportError = useCallback(
    (message: string) => {
      if (!mountedRef.current || errorRef.current) return;

      errorRef.current = true;
      setFailed(true);
      setReady(false);

      onError?.(message);
    },
    [onError]
  );

  const handleMessage = useCallback(
    (event: { nativeEvent: { data: string } }) => {
      if (!mountedRef.current) return;

      let data: PlayerEvent;

      try {
        data = JSON.parse(event.nativeEvent.data);
      } catch {
        reportError('Invalid player communication message.');
        return;
      }

      if (!data || typeof data.type !== 'string') return;

      switch (data.type) {
        case 'ready': {
          if (readyRef.current) return;

          readyRef.current = true;
          setReady(true);

          onReady?.();
          break;
        }

        case 'state': {
          const allowedStates: PlayerState[] = [
            'unstarted',
            'playing',
            'paused',
            'buffering',
            'ended',
          ];

          if (
            data.state &&
            allowedStates.includes(data.state)
          ) {
            onStateChange?.(data.state);
          }

          break;
        }

        case 'progress': {
          const currentTime = Number(data.currentTime);
          const duration = Number(data.duration);

          if (
            Number.isFinite(currentTime) &&
            Number.isFinite(duration)
          ) {
            onProgress?.(currentTime, duration);
          }

          break;
        }

        case 'error': {
          const code = Number(data.errorCode);
          reportError(
            ERROR_MESSAGES[code] ??
              `YouTube playback error (${code}).`
          );
          break;
        }

        default:
          break;
      }
    },
    [onReady, onStateChange, onProgress, reportError]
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
          html,
          baseUrl: APP_ORIGIN + '/',
        }}
        style={styles.webView}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction
        allowsFullscreenVideo
        mixedContentMode="never"
        originWhitelist={['https://*', 'http://*']}
        onMessage={handleMessage}
        onError={() => {
          reportError('Unable to load the YouTube player.');
        }}
        onHttpError={(event) => {
          if (event.nativeEvent.statusCode >= 400) {
            reportError(
              `Player network error (${event.nativeEvent.statusCode}).`
            );
          }
        }}
        onRenderProcessGone={() => {
          reportError('The video player stopped unexpectedly.');
        }}
        setSupportMultipleWindows={false}
        javaScriptCanOpenWindowsAutomatically={false}
        cacheEnabled
      />

      {!ready && !failed && (
        <View style={styles.loading}>
          <ActivityIndicator color="#FFFFFF" size="large" />

          <Text style={styles.loadingText}>
            Loading video...
          </Text>
        </View>
      )}

      {failed && (
        <View style={styles.loading}>
          <Text style={styles.errorText}>
            Video playback unavailable.
          </Text>
        </View>
      )}
    </View>
  );
}

export default memo(YouTubePlayer);

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000000',
    overflow: 'hidden',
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
    color: '#A1A1A1',
    fontSize: 13,
    marginTop: 12,
  },

  error: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#101010',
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
