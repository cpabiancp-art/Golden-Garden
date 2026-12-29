import { FruitKind } from '../game/types';

interface FruitGlyphProps {
  kind: FruitKind;
  color: string;
  className?: string;
}

/**
 * Distinct, bold inline SVG symbols paired with every block color so children
 * and color-blind or senior players can tell pieces apart at a single glance.
 */
export function FruitGlyph({ kind, color, className = 'w-1/2 h-1/2' }: FruitGlyphProps) {
  switch (kind) {
    case 'apple':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M12 6.5c0-1.8 1.2-3 2.5-3.2" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
          <path
            d="M12 7.2c-1.8-1.1-5.2-.4-6 3.1-1 4.2 1.8 9.2 4.4 9.7.8.1 1.2-.3 1.6-.3s.8.4 1.6.3c2.6-.5 5.4-5.5 4.4-9.7-.8-3.5-4.2-4.2-6-3.1Z"
            fill={color}
          />
        </svg>
      );
    case 'lemon':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="4.8" fill={color} />
          <path
            d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"
            stroke={color}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M19.5 4.5C12 4.5 5 8.5 5 16c0 .8.1 1.6.3 2.4L4 19.7c-.4.4-.4 1 0 1.3.4.4 1 .4 1.3 0l1.3-1.3c.8.2 1.6.3 2.4.3 7.5 0 11.5-7 10.5-15.5Z"
            fill={color}
          />
          <path d="M8.5 15.5c2.2-2.6 4.8-4.8 7.5-6.5" stroke="rgba(26,94,56,0.55)" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'berry':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 3.2C12 3.2 6 10.4 6 14.6a6 6 0 1 0 12 0C18 10.4 12 3.2 12 3.2Z"
            fill={color}
          />
        </svg>
      );
    case 'plum':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 3.2l2.3 5.2 5.7.5-4.3 3.7 1.3 5.5L12 15.2l-5 2.9 1.3-5.5-4.3-3.7 5.7-.5L12 3.2Z"
            fill={color}
          />
        </svg>
      );
    case 'orange':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" fill={color} />
          <path d="M12 6.8v10.4M6.8 12h10.4" stroke="rgba(156,68,8,0.45)" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'gold':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 2.4l2.7 6 6.5.6-4.9 4.3 1.5 6.4L12 16.4l-5.8 3.3 1.5-6.4-4.9-4.3 6.5-.6L12 2.4Z"
            fill={color}
            stroke="#9E6900"
            strokeWidth="1.1"
          />
        </svg>
      );
  }
}
