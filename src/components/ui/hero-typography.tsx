import React, { useEffect, useState } from 'react';
import { HERO_COPY_SETS } from '../../content/heroCopy';

interface HeroTypographyProps {
  show: boolean;
  topLineRef?: React.RefObject<HTMLDivElement>;
  belowWrapRef?: React.RefObject<HTMLDivElement>;
}

function InlineRoleTicker({ words, className = '' }: { words: string[]; className?: string }) {
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || words.length <= 1) return;

    let swapTimer: ReturnType<typeof setTimeout> | null = null;
    const interval = setInterval(() => {
      setVisible(false);
      swapTimer = setTimeout(() => {
        setIdx((prev) => (prev + 1) % words.length);
        setVisible(true);
      }, 260);
    }, 2600);

    return () => {
      clearInterval(interval);
      if (swapTimer) clearTimeout(swapTimer);
    };
  }, [words]);

  return (
    <span
      className={`inline-block transition-all duration-300 ease-out ${
        visible ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 -translate-y-1.5 blur-[4px]'
      } ${className}`}
    >
      {words[idx]}
    </span>
  );
}

export function HeroTypography({ show, topLineRef, belowWrapRef }: HeroTypographyProps) {
  const roles = HERO_COPY_SETS.B.words;

  return (
    <div className="flex flex-col items-start max-w-3xl relative">
      {/* Top hooked group: Micro-label + DEBOJIT */}
      <div
        ref={topLineRef}
        className="flex flex-col items-start space-y-4 w-full"
        style={{ willChange: 'transform' }}
      >
        {/* Micro-label: Coral-Vermilion pill box with 📍 */}
        <div
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#090514]/75 border border-[#ff6b57]/35 backdrop-blur-md text-xs uppercase tracking-[0.22em] text-[#ff937d] shadow-lg shadow-black/40"
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            opacity: show ? 1 : 0,
            transform: show ? 'translateY(0)' : 'translateY(8px)',
            transition:
              'opacity 650ms ease-out 80ms, transform 650ms cubic-bezier(0.16, 1, 0.3, 1) 80ms',
          }}
        >
          <span aria-hidden="true">📍</span>
          <span>KOLKATA, INDIA</span>
        </div>

        {/* Big Display Name Line 1 — Inter Tight + T1 Line Mask Reveal */}
        <h1
          aria-label="Debojit Nath"
          className="font-extrabold tracking-[-0.04em] leading-[0.88] w-full"
          style={{
            fontFamily: "'Inter Tight', sans-serif",
            fontSize: 'clamp(3.6rem, 8.8vw, 8.0rem)',
          }}
        >
          <span className="block overflow-hidden py-1">
            <span
              aria-hidden="true"
              className="block text-[#fff8f3]"
              style={{
                textShadow: '0 2px 10px rgba(4,2,12,0.70)',
                transform: show ? 'translateY(0%)' : 'translateY(108%)',
                opacity: show ? 1 : 0,
                transition:
                  'transform 950ms cubic-bezier(0.16, 1, 0.3, 1) 140ms, opacity 500ms ease-out 140ms',
              }}
            >
              DEBOJIT
            </span>
          </span>
        </h1>
      </div>

      {/* Leading scroll group: NATH. + Brief */}
      <div
        ref={belowWrapRef}
        className="flex flex-col items-start w-full"
        style={{ willChange: 'transform' }}
      >
        <div
          aria-hidden="true"
          className="font-extrabold tracking-[-0.04em] leading-[0.88] overflow-hidden py-1"
          style={{
            fontFamily: "'Inter Tight', sans-serif",
            fontSize: 'clamp(3.6rem, 8.8vw, 8.0rem)',
            filter: 'drop-shadow(0 2px 10px rgba(4,2,12,0.72))',
          }}
        >
          <span
            className="block bg-clip-text text-transparent"
            style={{
              backgroundImage:
                'linear-gradient(105deg, #ff4d4d 0%, #ff7847 52%, #ffb067 100%)',
              transform: show ? 'translateY(0%)' : 'translateY(108%)',
              opacity: show ? 1 : 0,
              transition:
                'transform 950ms cubic-bezier(0.16, 1, 0.3, 1) 260ms, opacity 500ms ease-out 260ms',
            }}
          >
            NATH.
          </span>
        </div>

        {/* Small Mixed-Font Brief — T4 Blur-to-sharp + Instrument Serif Italic (T11 Shimmer) */}
        <p
          className="mt-5 sm:mt-6 text-[1.15rem] sm:text-2xl md:text-[1.6rem] text-[#f3ecff] font-normal tracking-normal max-w-2xl leading-relaxed"
          style={{
            fontFamily: "'Inter Tight', sans-serif",
            textShadow: '0 2px 8px rgba(4,2,12,0.88)',
            opacity: show ? 1 : 0,
            filter: show ? 'blur(0px)' : 'blur(12px)',
            transform: show ? 'translateY(0)' : 'translateY(12px)',
            transition:
              'opacity 850ms ease-out 440ms, filter 850ms ease-out 440ms, transform 850ms cubic-bezier(0.16, 1, 0.3, 1) 440ms',
          }}
        >
          <span className="font-light text-[#f2ebff]">Turning code &amp; neural nets into </span>
          <span
            className="italic text-[1.28em] font-normal bg-gradient-to-r from-amber-200 via-orange-300 to-rose-300 bg-[length:200%_auto] bg-clip-text text-transparent animate-text-shimmer px-0.5"
            style={{
              fontFamily: "'Instrument Serif', serif",
              filter:
                'drop-shadow(0 0 12px rgba(251,191,36,0.35)) drop-shadow(0 2px 6px rgba(4,2,12,0.85))',
            }}
          >
            living
          </span>
          <span className="font-light text-[#f2ebff]"> systems.</span>
          <span
            className="block mt-1.5 text-[#ffb69e] font-medium"
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.82em',
              textShadow: '0 2px 8px rgba(4,2,12,0.88)',
            }}
          >
            <span className="text-[#ff6b57] mr-2">—</span>
            <InlineRoleTicker words={roles} />
          </span>
        </p>
      </div>
    </div>
  );
}
