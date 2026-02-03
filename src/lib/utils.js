import { clsx } from 'clsx';

/**
 * Merge classnames conditionally (re-export of clsx for consistency).
 */
export function cn(...inputs) {
  return clsx(inputs);
}

/**
 * Map a color key string to its Tailwind-compatible class segments.
 */
export const COLOR_MAP = {
  accent: { text: 'text-accent', bg: 'bg-accent', border: 'border-accent', hex: '#00e5ff' },
  mmwave: { text: 'text-mmwave', bg: 'bg-mmwave', border: 'border-mmwave', hex: '#ff6b35' },
  audio: { text: 'text-audio', bg: 'bg-audio', border: 'border-audio', hex: '#7c4dff' },
  fusion: { text: 'text-fusion', bg: 'bg-fusion', border: 'border-fusion', hex: '#00e676' },
  slate: { text: 'text-slate-400', bg: 'bg-slate-400', border: 'border-slate-400', hex: '#94a3b8' },
  rose: { text: 'text-rose-500', bg: 'bg-rose-500', border: 'border-rose-500', hex: '#ef4444' },
};
