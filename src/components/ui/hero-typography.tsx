import React, { useEffect, useId, useRef, useState } from 'react';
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

interface OutlineLensTextProps {
  text: string;
  strokeColor: string;
  solidClassName?: string;
  solidStyle?: React.CSSProperties;
  lensRadius?: number;
}

function OutlineLensText({
  text,
  strokeColor,
  solidClassName = '',
  solidStyle,
  lensRadius = 92,
}: OutlineLensTextProps) {
  const rawId = useId();
  const filterId = `outline-${rawId.replace(/:/g, '')}`;
  const wrapRef = useRef<HTMLSpanElement>(null);
  const outlineRef = useRef<HTMLSpanElement>(null);
  const solidRef = useRef<HTMLSpanElement>(null);
  const targetRadiusRef = useRef(0);
  const currentRadiusRef = useRef(0);
  const posRef = useRef({ x: -999, y: -999 });
  const rafRef = useRef<number | null>(null);

  const applyMask = () => {
    const solidEl = solidRef.current;
    const outlineEl = outlineRef.current;
    if (!solidEl || !outlineEl) return;
    const r = currentRadiusRef.current;
    if (r <= 0.5) {
      solidEl.style.webkitMaskImage = 'none';
      solidEl.style.maskImage = 'none';
      outlineEl.style.clipPath = 'circle(0px at -999px -999px)';
      return;
    }
    const { x, y } = posRef.current;
    const mask = `radial-gradient(circle ${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, transparent 0%, transparent 97%, black 100%)`;
    solidEl.style.webkitMaskImage = mask;
    solidEl.style.maskImage = mask;
    outlineEl.style.clipPath = `circle(${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
  };

  const animateRadius = () => {
    const diff = targetRadiusRef.current - currentRadiusRef.current;
    if (Math.abs(diff) < 0.4) {
      currentRadiusRef.current = targetRadiusRef.current;
      applyMask();
      rafRef.current = null;
      return;
    }
    currentRadiusRef.current += diff * 0.22;
    applyMask();
    rafRef.current = requestAnimationFrame(animateRadius);
  };

  const kickAnimation = () => {
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(animateRadius);
    }
  };

  useEffect(() => {
    const onWinMouseMove = (e: MouseEvent) => {
      const rect = wrapRef.current?.getBoundingClientRect();
      if (!rect) return;
      const isNear =
        e.clientX >= rect.left - lensRadius &&
        e.clientX <= rect.right + lensRadius &&
        e.clientY >= rect.top - lensRadius &&
        e.clientY <= rect.bottom + lensRadius;

      if (isNear) {
        posRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        };
        targetRadiusRef.current = lensRadius;
        applyMask();
        kickAnimation();
      } else if (targetRadiusRef.current !== 0) {
        targetRadiusRef.current = 0;
        kickAnimation();
      }
    };

    const onDocMouseLeave = () => {
      targetRadiusRef.current = 0;
      kickAnimation();
    };

    window.addEventListener('mousemove', onWinMouseMove, { passive: true });
    document.addEventListener('mouseleave', onDocMouseLeave);
    return () => {
      window.removeEventListener('mousemove', onWinMouseMove);
      document.removeEventListener('mouseleave', onDocMouseLeave);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [lensRadius]);

  return (
    <span
      ref={wrapRef}
      className="relative inline-block pointer-events-auto cursor-default select-none"
    >
      {/* Merged outer-only SVG filter so variable-font overlaps on A, D, etc. never show inner seams */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id={filterId} x="-6%" y="-12%" width="112%" height="124%">
            <feMorphology in="SourceAlpha" operator="dilate" radius="1.8" result="dilated" />
            <feComposite in="dilated" in2="SourceAlpha" operator="out" result="outline" />
            <feFlood floodColor={strokeColor} result="flood" />
            <feComposite in="flood" in2="outline" operator="in" />
          </filter>
        </defs>
      </svg>

      {/* Base outlined hollow layer revealed strictly inside the cursor circle */}
      <span
        ref={outlineRef}
        aria-hidden="true"
        className="block"
        style={{
          color: '#000000',
          filter: `url(#${filterId})`,
          clipPath: 'circle(0px at -999px -999px)',
        }}
      >
        {text}
      </span>

      {/* Top solid layer with circular hole punched around cursor */}
      <span
        ref={solidRef}
        className={`absolute inset-0 block ${solidClassName}`}
        style={solidStyle}
      >
        {text}
      </span>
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

        {/* Big Display Name Line 1 — Inter Tight + T1 Line Mask Reveal + Cursor Outline Lens */}
        <h1
          aria-label="Debojit Nath"
          className="font-extrabold tracking-[-0.015em] leading-[0.92] w-full"
          style={{
            fontFamily: "'Inter Tight', sans-serif",
            fontSize: 'clamp(3.6rem, 8.8vw, 8.0rem)',
          }}
        >
          <span className="block overflow-hidden py-1 -mx-1">
            <span
              className="block"
              style={{
                transform: show ? 'translateY(0%)' : 'translateY(108%)',
                opacity: show ? 1 : 0,
                transition:
                  'transform 950ms cubic-bezier(0.16, 1, 0.3, 1) 140ms, opacity 500ms ease-out 140ms',
              }}
            >
              <OutlineLensText
                text="DEBOJIT"
                strokeColor="#fff8f3"
                solidClassName="text-[#fff8f3]"
                solidStyle={{ textShadow: '0 2px 10px rgba(4,2,12,0.70)' }}
              />
            </span>
          </span>
        </h1>
      </div>

      {/* Leading scroll group: NATH. + Brief */}
      <div
        ref={belowWrapRef}
        className="flex flex-col items-start w-full mt-1.5 sm:mt-2"
        style={{ willChange: 'transform' }}
      >
        <div
          aria-hidden="true"
          className="font-extrabold tracking-[-0.015em] leading-[0.92] overflow-hidden py-1 -mx-1"
          style={{
            fontFamily: "'Inter Tight', sans-serif",
            fontSize: 'clamp(3.6rem, 8.8vw, 8.0rem)',
            filter: 'drop-shadow(0 2px 10px rgba(4,2,12,0.72))',
          }}
        >
          <span
            className="block"
            style={{
              transform: show ? 'translateY(0%)' : 'translateY(108%)',
              opacity: show ? 1 : 0,
              transition:
                'transform 950ms cubic-bezier(0.16, 1, 0.3, 1) 260ms, opacity 500ms ease-out 260ms',
            }}
          >
            <OutlineLensText
              text="NATH."
              strokeColor="#ff7847"
              solidClassName="bg-clip-text text-transparent"
              solidStyle={{
                backgroundImage:
                  'linear-gradient(105deg, #ff4d4d 0%, #ff7847 52%, #ffb067 100%)',
              }}
            />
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
