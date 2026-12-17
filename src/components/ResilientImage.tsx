import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import {
  ImageContainerVariant,
  resolveImageFraming,
} from '../data/imageFraming';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  objectPosition?: 'center' | 'top';
  objectFit?: 'cover' | 'contain';
  containerVariant?: ImageContainerVariant;
  isIllustrative?: boolean;
  showIllustrativeLabel?: boolean;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className,
  loading = 'lazy',
  objectPosition,
  objectFit,
  containerVariant = 'default',
  isIllustrative = false,
  showIllustrativeLabel = false,
  fallbackTitle,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className="w-full h-full min-h-[180px] bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-950 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden"
        role="img"
        aria-label={alt}
      >
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(250,204,21,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(200,22,29,0.22) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="relative z-10 flex flex-col items-center gap-2.5 max-w-xs">
          <div className="w-10 h-10 rounded-md border border-yellow-400/40 bg-[#C8161D]/20 flex items-center justify-center text-yellow-400">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-display font-semibold text-white">
            {fallbackTitle || alt}
          </p>
          <p className="text-xs text-zinc-400">
            VIDROVEL Vidros Automotivos · Mauá/SP
          </p>
        </div>
      </div>
    );
  }

  const framing = resolveImageFraming(
    src,
    containerVariant,
    objectPosition,
    objectFit
  );

  if (framing.fitMode === 'contain-ambient') {
    return (
      <div className="relative w-full h-full overflow-hidden bg-[#121418]">
        <img
          src={src}
          alt=""
          aria-hidden="true"
          loading={loading}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-45 brightness-50 pointer-events-none select-none"
        />
        <img
          src={src}
          alt={alt}
          loading={loading}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="relative z-10 w-full h-full object-contain object-center"
        />
        {isIllustrative && showIllustrativeLabel && (
          <span className="absolute bottom-2.5 right-2.5 z-20 bg-zinc-950/85 backdrop-blur-sm text-zinc-100 text-[11px] px-2 py-0.5 rounded-sm border border-white/15">
            Imagem ilustrativa
          </span>
        )}
      </div>
    );
  }

  const isContainWhite = framing.fitMode === 'contain-white';
  const wrapperBg = isContainWhite ? 'bg-white' : 'bg-zinc-900';
  const fitClass = isContainWhite
    ? 'object-contain bg-white p-2'
    : 'object-cover';

  return (
    <div className={`relative w-full h-full overflow-hidden ${wrapperBg}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={
          className || `w-full h-full ${fitClass} ${framing.positionClass}`
        }
      />
      {isIllustrative && showIllustrativeLabel && (
        <span className="absolute bottom-2.5 right-2.5 bg-zinc-950/85 backdrop-blur-sm text-zinc-100 text-[11px] px-2 py-0.5 rounded-sm border border-white/15">
          Imagem ilustrativa
        </span>
      )}
    </div>
  );
}
