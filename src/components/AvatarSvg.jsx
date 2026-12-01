import React from 'react';
import { getAvatarById } from '../data/avatars';

export default function AvatarSvg({ avatarId, size = 64, className = '', showShellPin = false }) {
  const av = getAvatarById(avatarId);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={`select-none ${className}`}
      aria-hidden="true"
    >
      {/* Background circle */}
      <circle cx="40" cy="40" r="38" fill={av.bg} />
      <circle cx="40" cy="40" r="36.5" fill="none" stroke={av.body} strokeWidth="2" opacity="0.25" />

      {/* Ears / Top decorative traits */}
      {av.earType === 'leaf' && (
        <g>
          <path d="M40 20 C34 8, 22 10, 26 20 C30 22, 36 22, 40 20 Z" fill={av.accent} />
          <path d="M40 20 C46 8, 58 10, 54 20 C50 22, 44 22, 40 20 Z" fill={av.body} />
        </g>
      )}
      {av.earType === 'cat' && (
        <g>
          <polygon points="21,28 24,11 36,21" fill={av.body} />
          <polygon points="24,25 26,16 32,22" fill={av.belly} />
          <polygon points="59,28 56,11 44,21" fill={av.body} />
          <polygon points="56,25 54,16 48,22" fill={av.belly} />
        </g>
      )}
      {av.earType === 'round' && (
        <g>
          <circle cx="22" cy="22" r="8" fill={av.body} />
          <circle cx="22" cy="22" r="4.5" fill={av.belly} />
          <circle cx="58" cy="22" r="8" fill={av.body} />
          <circle cx="58" cy="22" r="4.5" fill={av.belly} />
        </g>
      )}
      {av.earType === 'antenna' && (
        <g>
          <path d="M31 23 Q26 12 22 14" stroke={av.accent} strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="21" cy="14" r="4.5" fill="#F2B705" />
          <path d="M49 23 Q54 12 58 14" stroke={av.accent} strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="59" cy="14" r="4.5" fill="#F2B705" />
        </g>
      )}
      {av.earType === 'horns' && (
        <g>
          <path d="M24 25 Q18 14 27 12 Q30 16 31 22 Z" fill={av.accent} />
          <path d="M56 25 Q62 14 53 12 Q50 16 49 22 Z" fill={av.accent} />
        </g>
      )}
      {av.earType === 'rays' && (
        <g fill="#F2B705">
          <polygon points="40,7 36,18 44,18" />
          <polygon points="24,13 24,23 32,19" />
          <polygon points="56,13 56,23 48,19" />
        </g>
      )}
      {av.earType === 'fins' && (
        <g>
          <path d="M16 42 Q8 34 15 26 Q22 31 20 41 Z" fill={av.accent} />
          <path d="M64 42 Q72 34 65 26 Q58 31 60 41 Z" fill={av.accent} />
        </g>
      )}
      {av.earType === 'star' && (
        <g>
          <polygon
            points="40,7 43,14 50,14 44.5,18.5 46.5,25 40,21 33.5,25 35.5,18.5 30,14 37,14"
            fill="#F2B705"
          />
        </g>
      )}

      {/* Little feet */}
      <ellipse cx="30" cy="65" rx="7" ry="4.5" fill={av.accent} />
      <ellipse cx="50" cy="65" rx="7" ry="4.5" fill={av.accent} />

      {/* Main rounded monster-buddy body */}
      <rect x="18" y="19" width="44" height="45" rx="22" fill={av.body} />

      {/* Soft lighter belly */}
      <ellipse cx="40" cy="52" rx="14" ry="10" fill={av.belly} opacity="0.85" />

      {/* Little hands */}
      <circle cx="17" cy="46" r="5" fill={av.body} />
      <circle cx="63" cy="46" r="5" fill={av.body} />

      {/* Eyes */}
      {av.eyeStyle === 'sparkle' && (
        <g>
          <circle cx="31" cy="36" r="5.5" fill="#FFFFFF" />
          <circle cx="49" cy="36" r="5.5" fill="#FFFFFF" />
          <circle cx="32" cy="36" r="3.2" fill="#1E293B" />
          <circle cx="50" cy="36" r="3.2" fill="#1E293B" />
          <circle cx="33.3" cy="34.5" r="1.2" fill="#FFFFFF" />
          <circle cx="51.3" cy="34.5" r="1.2" fill="#FFFFFF" />
        </g>
      )}
      {av.eyeStyle === 'happy' && (
        <g>
          <circle cx="31" cy="36" r="5" fill="#FFFFFF" />
          <circle cx="49" cy="36" r="5" fill="#FFFFFF" />
          <circle cx="31" cy="36.5" r="2.8" fill="#1E293B" />
          <circle cx="49" cy="36.5" r="2.8" fill="#1E293B" />
          <circle cx="32" cy="35.3" r="1" fill="#FFFFFF" />
          <circle cx="50" cy="35.3" r="1" fill="#FFFFFF" />
        </g>
      )}
      {av.eyeStyle === 'cute' && (
        <g>
          <ellipse cx="31" cy="36" rx="4.2" ry="5" fill="#1E293B" />
          <ellipse cx="49" cy="36" rx="4.2" ry="5" fill="#1E293B" />
          <circle cx="32.4" cy="34" r="1.6" fill="#FFFFFF" />
          <circle cx="50.4" cy="34" r="1.6" fill="#FFFFFF" />
        </g>
      )}
      {av.eyeStyle === 'grin' && (
        <g>
          <path d="M26 36 Q31 31 36 36" stroke="#1E293B" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M44 36 Q49 31 54 36" stroke="#1E293B" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </g>
      )}

      {/* Rosy cheeks */}
      <ellipse cx="24" cy="42" rx="3.5" ry="2.1" fill="#FB7185" opacity="0.45" />
      <ellipse cx="56" cy="42" rx="3.5" ry="2.1" fill="#FB7185" opacity="0.45" />

      {/* Friendly smile */}
      <path
        d="M34 44 Q40 49.5 46 44"
        stroke="#1E293B"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />

      {/* Optional golden Camino shell badge on belly */}
      {showShellPin && (
        <g transform="translate(40, 54) scale(0.45)">
          <path d="M0 10 L-11 -6 C-7 -12 7 -12 11 -6 Z" fill="#F2B705" stroke="#92400E" strokeWidth="2" />
          <path d="M0 10 L-5 -8 M0 10 L0 -10 M0 10 L5 -8" stroke="#92400E" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}
