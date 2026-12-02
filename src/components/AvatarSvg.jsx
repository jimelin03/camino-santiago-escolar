import React from 'react';
import { getAvatarById } from '../data/avatars';

/**
 * Illustrated SVG cartoon Pilgrim Kid portrait OR custom uploaded student drawing/photo!
 * Supports:
 * 1) `customPhotoUrl` (student's uploaded hand-drawing or photo, cleanly framed in a circle)
 * 2) `customConfig` (custom-designed SVG pilgrim attributes: skin, hair, hairStyle, shirt, scarf, hat, hatColor, glasses, bg)
 * 3) `avatarId` (16 built-in charming pilgrim presets, 100 % backward-compatible)
 */
export default function AvatarSvg({
  avatarId,
  customConfig = null,
  customPhotoUrl = null,
  size = 64,
  className = '',
  showShellPin = false,
}) {
  if (customPhotoUrl) {
    const pinSize = Math.max(14, Math.round(size * 0.3));
    return (
      <div
        style={{ width: size, height: size }}
        className={`relative inline-flex items-center justify-center rounded-full shrink-0 ${className}`}
      >
        <img
          src={customPhotoUrl}
          alt="Peregrino personalizado"
          className="w-full h-full rounded-full object-cover border-2 border-white shadow-2xs bg-[#FAF7F0]"
        />
        {showShellPin && (
          <svg
            width={pinSize}
            height={pinSize}
            viewBox="0 0 22 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="absolute -bottom-0.5 -right-0.5 drop-shadow-xs"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="10" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
            <path
              d="M11 4L6.2 15H15.8L11 4Z"
              fill="#F4B915"
              stroke="#78350F"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path d="M11 6V14.5M9 14.5L10.2 8M13 14.5L11.8 8" stroke="#78350F" strokeWidth="1" />
          </svg>
        )}
      </div>
    );
  }

  const base = getAvatarById(avatarId);
  const av = customConfig ? { ...base, ...customConfig } : base;
  const hatCrown = av.hatColor || '#3B2619';
  const hatBrim = av.hatBrimColor || av.hatColor || '#4A3122';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Circular warm badge backdrop */}
      <circle cx="50" cy="50" r="46" fill={av.bg} stroke="#FFFFFF" strokeWidth="3.5" />

      {/* Back Hair Layer */}
      {av.hairStyle === 'pigtails' && (
        <>
          <circle cx="21" cy="48" r="11" fill={av.hair} />
          <circle cx="79" cy="48" r="11" fill={av.hair} />
          <circle cx="26" cy="43" r="3" fill={av.scarf} />
          <circle cx="74" cy="43" r="3" fill={av.scarf} />
        </>
      )}
      {av.hairStyle === 'braids' && (
        <>
          <ellipse cx="26" cy="57" rx="6.5" ry="15" fill={av.hair} />
          <ellipse cx="74" cy="57" rx="6.5" ry="15" fill={av.hair} />
          <rect x="21" y="65" width="10" height="3.2" rx="1.6" fill={av.scarf} />
          <rect x="69" y="65" width="10" height="3.2" rx="1.6" fill={av.scarf} />
        </>
      )}
      {av.hairStyle === 'buns' && (
        <>
          <circle cx="26" cy="27" r="10.5" fill={av.hair} />
          <circle cx="74" cy="27" r="10.5" fill={av.hair} />
        </>
      )}
      {av.hairStyle === 'bob' && (
        <path
          d="M23 48C23 30 33 22 50 22C67 22 77 30 77 48V64C77 67 72 68 69 65H31C28 68 23 67 23 64V48Z"
          fill={av.hair}
        />
      )}
      {av.hairStyle === 'afro' && (
        <>
          <circle cx="50" cy="36" r="24" fill={av.hair} />
          <circle cx="28" cy="42" r="12" fill={av.hair} />
          <circle cx="72" cy="42" r="12" fill={av.hair} />
        </>
      )}

      {/* Backpack straps peeking behind shoulders */}
      <path
        d="M27 72C27 62 35 58 50 58C65 58 73 62 73 72L76 90C69 94.5 60 96 50 96C40 96 31 94.5 24 90L27 72Z"
        fill={av.shirt}
      />
      <path d="M35 67V89" stroke="#5A3921" strokeWidth="4.2" strokeLinecap="round" strokeOpacity="0.8" />
      <path d="M65 67V89" stroke="#5A3921" strokeWidth="4.2" strokeLinecap="round" strokeOpacity="0.8" />

      {/* Pilgrim neckerchief / scarf */}
      <path d="M36 66C41 74 59 74 64 66C59 69 41 69 36 66Z" fill={av.scarf} />
      <path d="M44 70L50 80L56 70H44Z" fill={av.scarf} />

      {/* Neck & Ears */}
      <rect x="44" y="58" width="12" height="11" rx="5" fill={av.skin} />
      <circle cx="27.5" cy="48" r="5" fill={av.skin} />
      <circle cx="72.5" cy="48" r="5" fill={av.skin} />

      {/* Head */}
      <ellipse cx="50" cy="46.5" rx="22" ry="22.5" fill={av.skin} />

      {/* Front Hair / Bangs */}
      {av.hairStyle === 'spiky' && (
        <path
          d="M28 42C28 28 38 22 50 22C62 22 72 28 72 42C68 34 61 31 55 34L50 28L44 34C38 31 32 34 28 42Z"
          fill={av.hair}
        />
      )}
      {av.hairStyle === 'curly' && (
        <>
          <circle cx="34" cy="31" r="8" fill={av.hair} />
          <circle cx="44" cy="27" r="9" fill={av.hair} />
          <circle cx="56" cy="27" r="9" fill={av.hair} />
          <circle cx="66" cy="31" r="8" fill={av.hair} />
        </>
      )}
      {av.hairStyle === 'parted' && (
        <path
          d="M28 44C28 28 38 22 50 22C62 22 72 28 72 44C66 34 54 32 41 35C36 36 32 39 28 44Z"
          fill={av.hair}
        />
      )}
      {(av.hairStyle === 'pigtails' ||
        av.hairStyle === 'braids' ||
        av.hairStyle === 'buns' ||
        av.hairStyle === 'bob') && (
        <path
          d="M28 43C28 28 38 22 50 22C62 22 72 28 72 43C66 34 59 31 50 32C41 31 34 34 28 43Z"
          fill={av.hair}
        />
      )}
      {av.hairStyle === 'afro' && (
        <path
          d="M28 40C32 31 40 28 50 28C60 28 68 31 72 40C66 34 58 32 50 32C42 32 34 34 28 40Z"
          fill={av.hair}
        />
      )}

      {/* Optional Cute Pilgrim Hat with Tiny White Shell */}
      {av.hat && (
        <g>
          <ellipse cx="50" cy="27.5" rx="31" ry="6.5" fill={hatBrim} />
          <path d="M31 27C31 15.5 39 10.5 50 10.5C61 10.5 69 15.5 69 27H31Z" fill={hatCrown} />
          <path
            d="M32 24.5C38 26.5 62 26.5 68 24.5"
            stroke="#F4B915"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path d="M50 14.5L46.5 21.5H53.5L50 14.5Z" fill="#FFFDF7" />
        </g>
      )}

      {/* Expressive Cartoon Eyes */}
      <circle cx="41.5" cy="47.5" r="4.6" fill="#FFFFFF" />
      <circle cx="58.5" cy="47.5" r="4.6" fill="#FFFFFF" />
      <circle cx="42.2" cy="47.8" r="2.7" fill="#1E1714" />
      <circle cx="59.2" cy="47.8" r="2.7" fill="#1E1714" />
      <circle cx="43.2" cy="46.4" r="1.1" fill="#FFFFFF" />
      <circle cx="60.2" cy="46.4" r="1.1" fill="#FFFFFF" />

      {/* Cute Glasses (optional) */}
      {av.glasses && (
        <g stroke="#334155" strokeWidth="2" fill="none">
          <circle cx="41.5" cy="47.5" r="6.8" />
          <circle cx="58.5" cy="47.5" r="6.8" />
          <path d="M48.3 47.5H51.7" />
        </g>
      )}

      {/* Rosy Cheeks */}
      <ellipse cx="34.5" cy="53.5" rx="4.2" ry="2.5" fill="#FB7185" fillOpacity="0.48" />
      <ellipse cx="65.5" cy="53.5" rx="4.2" ry="2.5" fill="#FB7185" fillOpacity="0.48" />

      {/* Friendly Smile */}
      <path
        d="M43 56.5C45.2 60 54.8 60 57 56.5"
        stroke="#2B1D12"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Golden Camino Scallop Shell Medal Pin unlocked after 5+ km */}
      {showShellPin && (
        <g transform="translate(69, 67)">
          <circle cx="10" cy="10" r="10.5" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
          <path
            d="M10 3.5L5.2 14.5H14.8L10 3.5Z"
            fill="#F4B915"
            stroke="#78350F"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M10 5.5V14M8 14L9.2 7.5M12 14L10.8 7.5" stroke="#78350F" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
}
