import { useEffect, useRef, useState } from 'react';
import BoxLoader from './ui/box-loader';

interface LoadingScreenProps {
  onComplete?: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [fadeOut, setFadeOut] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const realProgressRef = useRef(0);

  // Real Asset Preloader (Astronaut + Murph's Bedroom GLBs + Planet & Mountain layers)
  useEffect(() => {
    let isCancelled = false;

    const preloadAll = async () => {
      let astronautPercent = 0;
      let bedroomPercent = 0;
      let imagesPercent = 0;

      const updateTotal = () => {
        if (!isCancelled) {
          realProgressRef.current =
            astronautPercent * 0.65 + bedroomPercent * 0.20 + imagesPercent * 0.15;
        }
      };

      const images = [
        '/shapes/planet.png',
        '/shapes/mountain1.png',
        '/shapes/mountain2.png',
        '/shapes/mountain3.png',
      ];
      let loadedImages = 0;

      const loadImagesPromise = Promise.all(
        images.map(
          (src) =>
            new Promise<void>((resolve) => {
              const img = new Image();
              img.src = src;
              img.onload = () => {
                loadedImages++;
                imagesPercent = (loadedImages / images.length) * 100;
                updateTotal();
                resolve();
              };
              img.onerror = () => {
                loadedImages++;
                imagesPercent = (loadedImages / images.length) * 100;
                updateTotal();
                resolve();
              };
            })
        )
      );

      const streamModel = async (
        url: string,
        fallbackBytes: number,
        onProgress: (pct: number) => void
      ) => {
        try {
          const response = await fetch(url);
          if (!response.body) {
            onProgress(100);
            return;
          }
          const contentLength = response.headers.get('content-length');
          const totalBytes = contentLength ? parseInt(contentLength, 10) : fallbackBytes;
          const reader = response.body.getReader();
          let loadedBytes = 0;

          while (true) {
            const { done, value } = await reader.read();
            if (done || isCancelled) break;
            loadedBytes += value?.length || 0;
            onProgress(Math.min(100, (loadedBytes / totalBytes) * 100));
          }
          onProgress(100);
        } catch (err) {
          console.warn(`Preload stream fallback (${url}):`, err);
          onProgress(100);
        }
      };

      await Promise.all([
        loadImagesPromise,
        streamModel('/models/astronaut.glb', 21580712, (pct) => {
          astronautPercent = pct;
          updateTotal();
        }),
        streamModel('/models/murphs_bedroom.glb', 4531748, (pct) => {
          bedroomPercent = pct;
          updateTotal();
        }),
      ]);
      if (!isCancelled) {
        realProgressRef.current = 100;
      }
    };

    preloadAll();

    // Safety fallback: ensure loading concludes within 12s even on stalled connections
    const timeout = setTimeout(() => {
      realProgressRef.current = 100;
    }, 12000);

    return () => {
      isCancelled = true;
      clearTimeout(timeout);
    };
  }, []);

  // Wait for assets + minimum display time, then fade out cleanly
  useEffect(() => {
    let animId: number;
    let fadeTimer: ReturnType<typeof setTimeout> | null = null;
    let doneTimer: ReturnType<typeof setTimeout> | null = null;
    const startTime = performance.now();
    let completeTriggered = false;
    const minTime = 1600;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      if (realProgressRef.current >= 100 && elapsed >= minTime && !completeTriggered) {
        completeTriggered = true;
        setFadeOut(true);
        fadeTimer = setTimeout(() => {
          setIsDone(true);
          onComplete?.();
        }, 650);
        return;
      }
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      if (fadeTimer) clearTimeout(fadeTimer);
      if (doneTimer) clearTimeout(doneTimer);
    };
  }, [onComplete]);

  // Lock all scroll mechanisms (wheel, touch, keyboard, overflow) while loading
  useEffect(() => {
    if (isDone) return;

    const preventScroll = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      return false;
    };

    const preventKeyScroll = (e: KeyboardEvent) => {
      const blockedKeys = [
        'Space',
        'PageUp',
        'PageDown',
        'End',
        'Home',
        'ArrowLeft',
        'ArrowUp',
        'ArrowRight',
        'ArrowDown',
      ];
      if (blockedKeys.includes(e.code) || blockedKeys.includes(e.key)) {
        e.preventDefault();
        return false;
      }
    };

    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });
    window.addEventListener('keydown', preventKeyScroll, { passive: false });

    const originalHtmlOverflow = document.documentElement.style.overflow;
    const originalBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('wheel', preventScroll);
      window.removeEventListener('touchmove', preventScroll);
      window.removeEventListener('keydown', preventKeyScroll);
      document.documentElement.style.overflow = originalHtmlOverflow;
      document.body.style.overflow = originalBodyOverflow;
    };
  }, [isDone]);

  if (isDone) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-black transition-opacity duration-650 ${
        fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{ transitionDuration: '650ms' }}
    >
      <BoxLoader />
    </div>
  );
}
