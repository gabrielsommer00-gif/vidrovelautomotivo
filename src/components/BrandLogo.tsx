interface BrandLogoProps {
  variant?: 'light' | 'dark';
  showPlaceholderNote?: boolean;
  size?: 'compact' | 'header' | 'balanced';
  withSheen?: boolean;
}

export function BrandLogo({
  size = 'compact',
  withSheen = false,
}: BrandLogoProps) {
  const sizeClass =
    size === 'header'
      ? 'h-[52px] sm:h-[62px] lg:h-[70px] w-auto'
      : size === 'balanced'
        ? 'h-10 sm:h-11 lg:h-12 w-auto'
        : 'h-8 sm:h-9 md:h-10 w-auto';

  return (
    <span className="relative inline-flex items-center justify-center shrink-0 select-none">
      <img
        src="/assets/vidrovel/logo-oficial.png"
        alt="VIDROVEL Vidros Automotivos"
        width={1400}
        height={470}
        loading="eager"
        decoding="async"
        className={`block ${sizeClass} object-contain shrink-0 ${
          withSheen ? 'drop-shadow-[0_2px_14px_rgba(250,204,21,0.12)]' : ''
        }`}
      />
      {withSheen && (
        <span
          aria-hidden="true"
          className="vidrovel-logo-sheen pointer-events-none absolute inset-0"
        />
      )}
    </span>
  );
}
