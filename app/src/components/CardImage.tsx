import { useState } from 'react';

interface CardImageProps {
  src?: string;
  fallback: string;
  alt: string;
}

/**
 * The picture at the top of a card. Uses the fallback when there is no image
 * or the image cannot be loaded, so every card in a grid keeps the same shape.
 */
export default function CardImage({ src, fallback, alt }: CardImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const current = src && src !== failedSrc ? src : fallback;

  return (
    <div className="overflow-hidden h-[200px] bg-gsc-light-blue">
      <img
        src={current}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => {
          if (current !== fallback) setFailedSrc(current);
        }}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
    </div>
  );
}
