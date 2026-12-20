import { HWATU_ART_SOURCES } from '@views/gostop/lib/cardArt';
import { useEffect, useRef } from 'react';

function loadImage(src: string): HTMLImageElement {
  const image = new Image();
  image.decoding = 'async';
  image.src = src;
  return image;
}

export function useHwatuPreload(): void {
  const keptRef = useRef<readonly HTMLImageElement[]>([]);

  useEffect(() => {
    keptRef.current = HWATU_ART_SOURCES.map(loadImage);
  }, []);
}
