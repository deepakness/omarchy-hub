'use client';

import { useState } from 'react';
import { getImageSrcSet, getImageUrl, getLocalImageFallback } from './imageUrl';

interface ScreenshotImageProps {
  screenshot: string;
  alt: string;
  className: string;
  sizes?: string;
}

export default function ScreenshotImage({
  screenshot,
  alt,
  className,
  sizes = '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw',
}: ScreenshotImageProps) {
  const [failedScreenshot, setFailedScreenshot] = useState<string | null>(null);
  const fallbackSrc = getLocalImageFallback(screenshot);
  const useFallback = failedScreenshot === screenshot && fallbackSrc !== null;

  const src = useFallback ? fallbackSrc : getImageUrl(screenshot, 800);
  const srcSet = useFallback ? undefined : getImageSrcSet(screenshot);

  return (
    /* eslint-disable-next-line @next/next/no-img-element -- screenshots are responsive WebP files served through the Photon CDN with local fallback */
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (!useFallback && fallbackSrc) {
          setFailedScreenshot(screenshot);
        }
      }}
    />
  );
}
