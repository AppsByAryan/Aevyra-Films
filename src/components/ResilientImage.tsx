import { useState } from 'react';
import { FilmIcon } from './Icons';

interface ResilientImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
  className?: string;
  aspectClassName?: string;
  priority?: boolean;
  width?: number;
  height?: number;
}

export function ResilientImage({
  src,
  alt,
  fallbackTitle,
  fallbackSubtitle,
  className = '',
  aspectClassName = 'aspect-[3/4]',
  priority = false,
  width,
  height,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(!src);

  return (
    <div
      className={`relative overflow-hidden bg-[#151519] ${aspectClassName} ${className}`}
    >
      {!failed && src ? (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#1D1D22] to-[#0B0B0D] p-8 text-center"
        >
          <FilmIcon className="mb-4 h-7 w-7 text-[#B99A62]/70" aria-hidden="true" />
          <p className="font-serif text-2xl text-[#F2EEE6]">{fallbackTitle}</p>
          {fallbackSubtitle && (
            <p className="mt-2 text-xs text-[#A7A19A]">{fallbackSubtitle}</p>
          )}
        </div>
      )}
    </div>
  );
}
