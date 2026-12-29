import { BuddyId } from '../game/types';

interface BuddyIconProps {
  id: BuddyId;
  className?: string;
}

/**
 * Six charming hand-crafted SVG orchard buddies kids can unlock with earned coins.
 */
export function BuddyIcon({ id, className = 'w-12 h-12' }: BuddyIconProps) {
  switch (id) {
    case 'pip':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 16c0-6 4-9 7-9" stroke="#5b3a22" strokeWidth="4" strokeLinecap="round" fill="none" />
          <ellipse cx="42" cy="14" rx="8" ry="4.5" transform="rotate(-24 42 14)" fill="#2a8754" />
          <path d="M32 18c-7-4-18-1-20 12-3 14 6 25 14 26 3 .4 4.5-1 6-1s3 1.4 6 1c8-1 17-12 14-26-2-13-13-16-20-12Z" fill="#e0533d" />
          <circle cx="24" cy="35" r="3" fill="#2b1b12" />
          <circle cx="40" cy="35" r="3" fill="#2b1b12" />
          <circle cx="25" cy="34" r="1" fill="#fff" />
          <circle cx="41" cy="34" r="1" fill="#fff" />
          <ellipse cx="19" cy="40" rx="4" ry="2.2" fill="#f79f8a" />
          <ellipse cx="45" cy="40" rx="4" ry="2.2" fill="#f79f8a" />
          <path d="M27 42c2 3 8 3 10 0" stroke="#2b1b12" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'bee':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="22" cy="20" rx="10" ry="7" transform="rotate(-25 22 20)" fill="#e8f6ff" stroke="#9ec4db" strokeWidth="2" />
          <ellipse cx="42" cy="20" rx="10" ry="7" transform="rotate(25 42 20)" fill="#e8f6ff" stroke="#9ec4db" strokeWidth="2" />
          <ellipse cx="32" cy="36" rx="20" ry="16" fill="#f4b728" stroke="#8a5c00" strokeWidth="2" />
          <rect x="20" y="23" width="6" height="26" rx="3" fill="#3a2818" />
          <rect x="38" y="23" width="6" height="26" rx="3" fill="#3a2818" />
          <circle cx="28" cy="34" r="2.6" fill="#2b1b12" />
          <circle cx="36" cy="34" r="2.6" fill="#2b1b12" />
          <path d="M28 40c2 2.4 6 2.4 8 0" stroke="#2b1b12" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M27 16l-3-6M37 16l3-6" stroke="#3a2818" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'hedgehog':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M12 38c0-15 9-25 20-25s20 10 20 25" fill="#734b2e" />
          <circle cx="15" cy="28" r="5" fill="#5e3c23" />
          <circle cx="23" cy="18" r="5" fill="#5e3c23" />
          <circle cx="32" cy="14" r="5" fill="#5e3c23" />
          <circle cx="41" cy="18" r="5" fill="#5e3c23" />
          <circle cx="49" cy="28" r="5" fill="#5e3c23" />
          <ellipse cx="32" cy="40" rx="18" ry="14" fill="#f3dfc1" />
          <circle cx="25" cy="38" r="2.8" fill="#2b1b12" />
          <circle cx="39" cy="38" r="2.8" fill="#2b1b12" />
          <circle cx="32" cy="43" r="3.4" fill="#4a301e" />
          <path d="M28 47c2 1.8 6 1.8 8 0" stroke="#4a301e" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'bunny':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="22" cy="18" rx="6" ry="14" transform="rotate(-10 22 18)" fill="#f8f2e8" stroke="#c8b8a2" strokeWidth="2" />
          <ellipse cx="42" cy="18" rx="6" ry="14" transform="rotate(10 42 18)" fill="#f8f2e8" stroke="#c8b8a2" strokeWidth="2" />
          <ellipse cx="22" cy="19" rx="3" ry="9" transform="rotate(-10 22 19)" fill="#f4b5ba" />
          <ellipse cx="42" cy="19" rx="3" ry="9" transform="rotate(10 42 19)" fill="#f4b5ba" />
          <circle cx="32" cy="39" r="18" fill="#f8f2e8" stroke="#c8b8a2" strokeWidth="2" />
          <circle cx="25" cy="37" r="2.8" fill="#2b1b12" />
          <circle cx="39" cy="37" r="2.8" fill="#2b1b12" />
          <ellipse cx="32" cy="42" rx="3" ry="2.2" fill="#e88a96" />
          <path d="M28 46c2 2 6 2 8 0" stroke="#5b3a22" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'owl':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M16 14l8 8-10 4zM48 14l-8 8 10 4z" fill="#63519e" />
          <ellipse cx="32" cy="36" rx="19" ry="20" fill="#6e5ba8" />
          <ellipse cx="32" cy="44" rx="12" ry="11" fill="#ebe6f5" />
          <circle cx="24" cy="30" r="8" fill="#fffdf6" />
          <circle cx="40" cy="30" r="8" fill="#fffdf6" />
          <circle cx="24" cy="30" r="3.6" fill="#2b1b12" />
          <circle cx="40" cy="30" r="3.6" fill="#2b1b12" />
          <path d="M28 36l4 5 4-5z" fill="#e5a31d" />
          <path d="M24 54h4M36 54h4" stroke="#e5a31d" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'fox':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M13 13l12 10-14 7zM51 13L39 23l14 7z" fill="#d96b27" />
          <path d="M24 14l4-7 4 5 4-5 4 7z" fill="#f5b82e" stroke="#9e6900" strokeWidth="1.5" />
          <path d="M12 34c0-11 9-18 20-18s20 7 20 18c0 12-10 21-20 22-10-1-20-10-20-22Z" fill="#e07428" />
          <path d="M14 38c6 10 12 16 18 18 6-2 12-8 18-18-8-3-14 1-18 5-4-4-10-8-18-5Z" fill="#fff5e6" />
          <circle cx="24" cy="34" r="2.8" fill="#2b1b12" />
          <circle cx="40" cy="34" r="2.8" fill="#2b1b12" />
          <circle cx="32" cy="44" r="3.4" fill="#2b1b12" />
        </svg>
      );
  }
}
