import { useState } from 'react';
import { Wrench } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  darkSurface?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  darkSurface = false,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 rounded-sm border p-4 text-center ${
          darkSurface
            ? 'border-light-primary-container bg-light-primary-container text-light-on-primary-container'
            : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant'
        } ${className}`}
      >
        <Wrench className="h-8 w-8 opacity-75" aria-hidden="true" />
        <span className="font-mono text-xs">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
