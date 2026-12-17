import { useCallback, useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface IntroVignetteProps {
  onStartReveal?: () => void;
  onFinished: () => void;
}

type IntroDeviceVariant = 'mobile' | 'desktop';

const MOBILE_VIDEO_SRC = '/videos/abertura-mobile.mp4';
const DESKTOP_VIDEO_SRC = '/videos/abertura-desktop.mp4';
const MOBILE_MEDIA_QUERY = '(max-width: 767px)';

const FADE_DURATION_MS = 700;
const STARTUP_TIMEOUT_MS = 8000;
const PLAYBACK_SAFETY_TIMEOUT_MS = 12000;

function detectDeviceVariant(): IntroDeviceVariant {
  if (typeof window === 'undefined') return 'desktop';
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches ? 'mobile' : 'desktop';
}

function shouldUseCoverFit(variant: IntroDeviceVariant): boolean {
  if (typeof window === 'undefined') return variant === 'desktop';
  const width = window.innerWidth;
  const height = window.innerHeight;
  if (!width || !height) return false;
  const aspect = width / height;

  if (variant === 'desktop') {
    // Preenche toda a área em telas widescreen padrão (16:9 / 16:10 próximas) sem cortar a marca.
    return aspect >= 1.64 && aspect <= 1.92;
  }

  // Em celulares 9:16 preenche 100%; em telas muito estreitas preserva as laterais da logo sem cortes.
  return aspect >= 0.53 && aspect <= 0.62;
}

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

  const [deviceVariant, setDeviceVariant] = useState<IntroDeviceVariant>(() => detectDeviceVariant());
  const [useCoverFit, setUseCoverFit] = useState<boolean>(() =>
    shouldUseCoverFit(detectDeviceVariant())
  );
  const [hasFirstFrame, setHasFirstFrame] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const activeVideoSrc = deviceVariant === 'mobile' ? MOBILE_VIDEO_SRC : DESKTOP_VIDEO_SRC;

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
    const mediaQuery = window.matchMedia(MOBILE_MEDIA_QUERY);

    const syncResponsiveState = () => {
      const nextVariant: IntroDeviceVariant = mediaQuery.matches ? 'mobile' : 'desktop';
      setUseCoverFit(shouldUseCoverFit(nextVariant));
      if (!startedRef.current && !completedRef.current) {
        setDeviceVariant((prev) => {
          if (prev !== nextVariant) {
            playRequestedRef.current = false;
            setHasFirstFrame(false);
          }
          return nextVariant;
        });
      }
    };

    syncResponsiveState();
    mediaQuery.addEventListener('change', syncResponsiveState);
    window.addEventListener('resize', syncResponsiveState);

    return () => {
      mediaQuery.removeEventListener('change', syncResponsiveState);
      window.removeEventListener('resize', syncResponsiveState);
    };
  }, []);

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

  useEffect(() => {
    if (!startedRef.current && !completedRef.current) {
      startPlayback();
    }
  }, [activeVideoSrc, startPlayback]);

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video || startedRef.current || completedRef.current) return;
    resetToStart(video);
    startPlayback();
  };

  const handleFirstFrameReady = () => {
    setHasFirstFrame(true);
  };

  const handleCanPlay = () => {
    setHasFirstFrame(true);
    startPlayback();
  };

  const handlePlaying = () => {
    startedRef.current = true;
    setHasFirstFrame(true);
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
      {/* Fallback visual elegante exibido apenas enquanto o primeiro frame do vídeo carrega */}
      <div
        aria-hidden={hasFirstFrame}
        className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#050608] transition-opacity duration-300 ${
          hasFirstFrame || autoplayBlocked ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(200, 22, 29, 0.14) 0%, rgba(250, 204, 21, 0.05) 28%, rgba(0, 0, 0, 0.96) 72%)',
          }}
        />
        <div className="relative z-10 flex flex-col items-center gap-4 px-6">
          <BrandLogo variant="light" size="header" withSheen />
          <div className="w-36 h-[2px] rounded-full bg-white/10 overflow-hidden">
            <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#C8161D] via-yellow-400 to-[#C8161D] animate-pulse" />
          </div>
        </div>
      </div>

      <video
        key={activeVideoSrc}
        ref={videoRef}
        data-intro-variant={deviceVariant}
        autoPlay
        muted
        playsInline
        preload="auto"
        controls={false}
        disablePictureInPicture
        controlsList="nodownload nofullscreen noremoteplayback"
        onLoadedMetadata={handleLoadedMetadata}
        onLoadedData={handleFirstFrameReady}
        onCanPlay={handleCanPlay}
        onPlaying={handlePlaying}
        onEnded={finishWithFade}
        onError={finishImmediately}
        className={`relative z-10 w-full h-full ${
          useCoverFit ? 'object-cover' : 'object-contain'
        } select-none pointer-events-none transition-opacity duration-300 ${
          hasFirstFrame ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <source src={activeVideoSrc} type="video/mp4" />
      </video>

      {autoplayBlocked && !isFadingOut && (
        <div className="absolute inset-0 z-20 bg-black/85 flex flex-col items-center justify-center p-6 text-center gap-5">
          <BrandLogo variant="light" size="header" withSheen />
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
