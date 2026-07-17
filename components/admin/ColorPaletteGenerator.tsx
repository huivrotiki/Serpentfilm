'use client';

import { useState, useEffect, useCallback } from 'react';

interface ColorPaletteGeneratorProps {
  currentColors: { bg: string; fg: string; accent: string; orb: string };
  onApply: (colors: { bg: string; fg: string; accent: string; orb: string }) => void;
}

type ColorKey = 'bg' | 'fg' | 'accent' | 'orb';

const LABELS: Record<ColorKey, string> = {
  bg: 'BG',
  fg: 'FG',
  accent: 'ACCENT',
  orb: 'ORB',
};

function hslToHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;

  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * Math.max(0, Math.min(1, color)))
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function rand(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function generatePalette(): Record<ColorKey, string> {
  const baseHue = Math.random() * 360;

  return {
    bg: hslToHex(baseHue, rand(10, 20), rand(2, 6)),
    fg: hslToHex(baseHue + 180, rand(15, 25), rand(85, 94)),
    accent: hslToHex(baseHue + 30, rand(30, 50), rand(55, 70)),
    orb: hslToHex(baseHue, rand(15, 30), rand(80, 90)),
  };
}

function contrastText(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? '#0a0a0a' : '#e8e4df';
}

const KEYS: ColorKey[] = ['bg', 'fg', 'accent', 'orb'];

export default function ColorPaletteGenerator({
  currentColors,
  onApply,
}: ColorPaletteGeneratorProps) {
  const [palette, setPalette] = useState<Record<ColorKey, string>>(currentColors);
  const [locked, setLocked] = useState<Record<ColorKey, boolean>>({
    bg: false,
    fg: false,
    accent: false,
    orb: false,
  });

  const generate = useCallback(() => {
    const fresh = generatePalette();
    setPalette((prev) => {
      const next = { ...prev };
      for (const key of KEYS) {
        if (!locked[key]) {
          next[key] = fresh[key];
        }
      }
      return next;
    });
  }, [locked]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.code === 'Space' &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        generate();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [generate]);

  const toggleLock = (key: ColorKey) => {
    setLocked((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div
      style={{
        background: '#0a0a0a',
        border: '1px solid #1a1a1a',
        borderRadius: 8,
        padding: 20,
        fontFamily: 'var(--sans, "Syne", sans-serif)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
        }}
      >
        <span style={{ color: '#e8e4df', fontSize: 13, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          Palette Generator
        </span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={generate}
            style={{
              background: '#1a1a1a',
              color: '#e8e4df',
              border: '1px solid #2a2a2a',
              borderRadius: 6,
              padding: '6px 14px',
              fontSize: 12,
              fontFamily: 'inherit',
              cursor: 'pointer',
              transition: 'background 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#252525')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#1a1a1a')}
          >
            Generate{' '}
            <span style={{ color: '#6b6560', fontSize: 11 }}>(space)</span>
          </button>
          <button
            onClick={() => onApply({ ...palette })}
            style={{
              background: '#e8e4df',
              color: '#0a0a0a',
              border: 'none',
              borderRadius: 6,
              padding: '6px 14px',
              fontSize: 12,
              fontWeight: 600,
              fontFamily: 'inherit',
              cursor: 'pointer',
              transition: 'opacity 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.85')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
          >
            Apply
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, borderRadius: 6, overflow: 'hidden' }}>
        {KEYS.map((key) => {
          const hex = palette[key];
          const textColor = contrastText(hex);
          const isLocked = locked[key];

          return (
            <div
              key={key}
              style={{
                flex: 1,
                minWidth: 80,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: 180,
                  background: hex,
                  borderRadius: 6,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  padding: '0 0 12px 0',
                  position: 'relative',
                  transition: 'box-shadow 0.2s',
                  boxShadow: isLocked ? 'inset 0 0 0 2px #e8e4df33' : 'none',
                }}
              >
                <button
                  onClick={() => toggleLock(key)}
                  title={isLocked ? 'Unlock' : 'Lock'}
                  style={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    width: 28,
                    height: 28,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: isLocked ? `${textColor}22` : 'transparent',
                    border: `1px solid ${textColor}33`,
                    borderRadius: 6,
                    cursor: 'pointer',
                    fontSize: 14,
                    lineHeight: 1,
                    padding: 0,
                    color: textColor,
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = `${textColor}33`)
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = isLocked
                      ? `${textColor}22`
                      : 'transparent')
                  }
                >
                  {isLocked ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={textColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={textColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                    </svg>
                  )}
                </button>

                <span
                  style={{
                    color: textColor,
                    fontSize: 11,
                    fontFamily: 'inherit',
                    fontWeight: 500,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    opacity: 0.7,
                    marginBottom: 2,
                  }}
                >
                  {LABELS[key]}
                </span>
                <span
                  style={{
                    color: textColor,
                    fontSize: 12,
                    fontFamily: '"SF Mono", "Fira Code", monospace',
                    fontWeight: 400,
                    userSelect: 'all',
                  }}
                >
                  {hex.toUpperCase()}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
