import { useCallback, useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';

interface IntroVignetteProps {
  onStartReveal?: () => void;
  onFinished: () => void;
}

const FADE_DURATION_MS = 700;
const STARTUP_TIMEOUT_MS = 8000;
const PLAYBACK_SAFETY_TIMEOUT_MS = 12000;

export function IntroVignette({ onStartReveal, onFinished }: IntroVignetteProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const completedRef = useRef(false);
  const startedRef = useRef(false);
  const playRequestedRef = useRef(false);
  const prevOverflowRef = useRef<string>('');
  const startupTimerRef = useRef<number | null>(null);
  const playbackTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const onStartRevealRef = useRef(onStartReveal);
  const onFinishedRef = useRef(onFinished);
  onStartRevealRef.current = onStartReveal;
  onFinishedRef.current = onFinished;

  const [isFadingOut, setIsFadingOut] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const clearPendingPlaybackTimers = useCallback(() => {
    if (startupTimerRef.current !== null) {
      window.clearTimeout(startupTimerRef.current);
      startupTimerRef.current = null;
    }
    if (playbackTimerRef.current !== null) {
      window.clearTimeout(playbackTimerRef.current);
      playbackTimerRef.current = null;
    }
  }, []);

  const restoreBodyScroll = useCallback(() => {
    document.body.style.overflow = prevOverflowRef.current;
  }, []);

  const finishImmediately = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    clearPendingPlaybackTimers();
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    restoreBodyScroll();
    onStartRevealRef.current?.();
    onFinishedRef.current();
  }, [clearPendingPlaybackTimers, restoreBodyScroll]);

  const finishWithFade = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    clearPendingPlaybackTimers();
    restoreBodyScroll();
    onStartRevealRef.current?.();
    setIsFadingOut(true);
    fadeTimerRef.current = window.setTimeout(() => {
      fadeTimerRef.current = null;
      onFinishedRef.current();
    }, FADE_DURATION_MS);
  }, [clearPendingPlaybackTimers, restoreBodyScroll]);

  const resetToStart = useCallback((video: HTMLVideoElement) => {
    try {
      if (video.readyState >= 1 && video.currentTime !== 0) {
        video.currentTime = 0;
      }
    } catch {
      // Alguns navegadores ignoram seek antes dos metadados carregarem.
    }
  }, []);

  const startPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video || completedRef.current || startedRef.current || playRequestedRef.current) return;

    playRequestedRef.current = true;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', 'true');
    resetToStart(video);

    if (!video.paused) return;

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise
        .then(() => {
          setAutoplayBlocked(false);
        })
        .catch((err: unknown) => {
          playRequestedRef.current = false;
          const errName =
            err && typeof err === 'object' && 'name' in err
              ? String((err as { name: string }).name)
              : '';
          if (errName === 'NotAllowedError') {
            if (startupTimerRef.current !== null) {
              window.clearTimeout(startupTimerRef.current);
              startupTimerRef.current = null;
            }
            setAutoplayBlocked(true);
          } else if (errName !== 'AbortError' && !startedRef.current && !completedRef.current) {
            finishImmediately();
          }
        });
    }
  }, [finishImmediately, resetToStart]);

  useEffect(() => {
    prevOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const video = videoRef.current;
    if (video) {
      resetToStart(video);
    }
    startPlayback();

    startupTimerRef.current = window.setTimeout(() => {
      if (!startedRef.current && !completedRef.current) {
        finishImmediately();
      }
    }, STARTUP_TIMEOUT_MS);

    return () => {
      clearPendingPlaybackTimers();
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
      restoreBodyScroll();
    };
    // Efeito de ciclo de vida único da vinheta por carregamento da página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video || startedRef.current || completedRef.current) return;
    resetToStart(video);
    startPlayback();
  };

  const handlePlaying = () => {
    startedRef.current = true;
    setAutoplayBlocked(false);
    if (startupTimerRef.current !== null) {
      window.clearTimeout(startupTimerRef.current);
      startupTimerRef.current = null;
    }
    if (playbackTimerRef.current === null && !completedRef.current) {
      playbackTimerRef.current = window.setTimeout(() => {
        finishWithFade();
      }, PLAYBACK_SAFETY_TIMEOUT_MS);
    }
  };

  const handleManualPlay = () => {
    const video = videoRef.current;
    if (!video) {
      finishImmediately();
      return;
    }
    setAutoplayBlocked(false);
    resetToStart(video);
    video.muted = false;
    video.play().catch(() => {
      video.muted = true;
      video.play().catch(() => {
        finishWithFade();
      });
    });
  };

  const handleEnterSite = () => {
    finishWithFade();
  };

  return (
    <div
      className={`fixed inset-0 z-[9999] w-screen h-dvh bg-black flex items-center justify-center overflow-hidden ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{ transition: `opacity ${FADE_DURATION_MS}ms ease-out` }}
      aria-label="Vinheta oficial de abertura VIDROVEL"
    >
      <video
        ref={videoRef}
        src="/videos/abertura.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        controlsList="nodownload nofullscreen noremoteplayback"
        onLoadedMetadata={handleLoadedMetadata}
        onCanPlay={startPlayback}
        onPlaying={handlePlaying}
        onEnded={finishWithFade}
        onError={finishImmediately}
        className="w-full h-full object-contain select-none pointer-events-none"
      />

      {autoplayBlocked && !isFadingOut && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-6 text-center gap-5">
          <p className="font-display text-2xl font-extrabold tracking-tight text-yellow-400">
            VIDROVEL
          </p>
          <p className="text-sm text-zinc-300 max-w-xs">
            Toque abaixo para assistir à vinheta de abertura ou acessar o site.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleManualPlay}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#C8161D] hover:bg-[#a61016] text-white text-sm font-bold cursor-pointer"
            >
              <Play className="w-4 h-4 text-yellow-300" aria-hidden="true" />
              Assistir vinheta
            </button>
            <button
              type="button"
              onClick={handleEnterSite}
              className="px-5 py-3 rounded-md bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-sm font-bold cursor-pointer"
            >
              Entrar no site
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
