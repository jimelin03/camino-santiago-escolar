import React from 'react';
import {
  Leaf,
  Bike,
  Star,
  Sun,
  Compass,
  BookOpen,
  Rocket,
  Palette,
  Award,
  Footprints,
  Backpack,
  Sparkles,
  School,
  Trees,
  Lock,
  Target,
  Flame,
  Shield,
} from 'lucide-react';

/**
 * Maps legacy saved emoji class icons from older localStorage entries into clean vector icon IDs.
 */
const LEGACY_ICON_MAP = {
  '🌿': 'leaf',
  '🚲': 'bike',
  '⭐': 'star',
  '🦉': 'compass',
  '🌞': 'sun',
  '🎒': 'backpack',
  '🧭': 'compass',
  '🐢': 'leaf',
  '🚀': 'rocket',
  '🎨': 'palette',
};

export const CLASS_ICON_OPTIONS = [
  { id: 'leaf', label: 'Naturaleza' },
  { id: 'bike', label: 'Bicicleta' },
  { id: 'star', label: 'Estrella' },
  { id: 'sun', label: 'Sol' },
  { id: 'backpack', label: 'Mochila' },
  { id: 'compass', label: 'Brújula' },
  { id: 'book', label: 'Lectura' },
  { id: 'rocket', label: 'Aventura' },
  { id: 'palette', label: 'Arte' },
  { id: 'shield', label: 'Equipo' },
];

export function normalizeClassIconId(icon) {
  if (!icon) return 'backpack';
  if (LEGACY_ICON_MAP[icon]) return LEGACY_ICON_MAP[icon];
  if (CLASS_ICON_OPTIONS.some((o) => o.id === icon)) return icon;
  return 'backpack';
}

export function ClassBadgeIcon({ icon, className = 'w-4 h-4' }) {
  const id = normalizeClassIconId(icon);
  switch (id) {
    case 'leaf':
      return <Leaf className={className} />;
    case 'bike':
      return <Bike className={className} />;
    case 'star':
      return <Star className={className} />;
    case 'sun':
      return <Sun className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'rocket':
      return <Rocket className={className} />;
    case 'palette':
      return <Palette className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'backpack':
    default:
      return <Backpack className={className} />;
  }
}

/**
 * Classic Jacobean Scallop Shell (Concha de Vieira) custom SVG.
 */
export function ScallopShellSvg({ size = 28, className = '', color = '#F4B915', stroke = '#2B1D12' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M24 7C14.5 7 7.5 14 7.5 23.5C7.5 29.8 11.4 34.4 16.8 36.2L14.5 40.5H33.5L31.2 36.2C36.6 34.4 40.5 29.8 40.5 23.5C40.5 14 33.5 7 24 7Z"
        fill={color}
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M24 36V10" stroke={stroke} strokeWidth="2.1" strokeLinecap="round" />
      <path d="M21 35.5L15 13.5" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      <path d="M27 35.5L33 13.5" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      <path d="M18.5 34.8L10 20.5" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" />
      <path d="M29.5 34.8L38 20.5" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Animated illustrated SVG walking pilgrim character (React version for StageProgressMap / UI).
 */
export function WalkingPilgrimSvg({ size = 40, facingLeft = false, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`pilgrim-walker-svg ${className}`}
      style={facingLeft ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      {/* Ground contact shadow */}
      <ellipse cx="31" cy="59" rx="16" ry="3.5" fill="#18231D" fillOpacity="0.22" />

      {/* Back walking leg */}
      <g className="pilgrim-leg-back">
        <path d="M27 42L21 54" stroke="#3B2618" strokeWidth="5.2" strokeLinecap="round" />
        <ellipse cx="19.5" cy="55.5" rx="5.2" ry="2.8" fill="#5A3921" />
      </g>

      {/* Front walking leg */}
      <g className="pilgrim-leg-front">
        <path d="M34 42L40 54" stroke="#3B2618" strokeWidth="5.2" strokeLinecap="round" />
        <ellipse cx="42" cy="55.5" rx="5.4" ry="2.8" fill="#5A3921" />
      </g>

      {/* Bouncing torso, cape, backpack, head & staff */}
      <g className="pilgrim-body-bob">
        {/* Flowing cape */}
        <path
          d="M24 27C16 30 12 37 11 44C17 44 23 42 28 38Z"
          fill="#2D2018"
          stroke="#1D140F"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Cozy hiker backpack */}
        <rect x="17" y="25" width="9" height="14" rx="4" fill="#D97736" stroke="#2B1D12" strokeWidth="1.6" />
        {/* Tunic body */}
        <path
          d="M24 27H37L40 44H22L24 27Z"
          fill="#DFB982"
          stroke="#2B1D12"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Belt & golden buckle */}
        <rect x="23" y="36.5" width="15" height="3.2" rx="1.2" fill="#2B1D12" />
        <rect x="29.5" y="36.2" width="4" height="3.8" rx="0.8" fill="#F4B915" />
        {/* Chest white scallop */}
        <path d="M32 30.5L29.5 34.5H34.5L32 30.5Z" fill="#FFFDF7" stroke="#2B1D12" strokeWidth="1.1" />

        {/* Wooden staff + golden gourd */}
        <g className="pilgrim-staff-swing">
          <path d="M47 11L42 56" stroke="#633C1F" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="49.5" cy="18.5" r="4.8" fill="#F4B915" stroke="#5A3921" strokeWidth="1.5" />
          <circle cx="46.5" cy="15.5" r="2.7" fill="#F4B915" stroke="#5A3921" strokeWidth="1.3" />
        </g>

        {/* Arm holding staff */}
        <path d="M35 30L44 35" stroke="#DFB982" strokeWidth="4.6" strokeLinecap="round" />
        <circle cx="44.5" cy="35.3" r="2.8" fill="#FFD1B3" stroke="#2B1D12" strokeWidth="1.3" />

        {/* Head */}
        <circle cx="32" cy="19.5" r="7.5" fill="#FFD1B3" stroke="#2B1D12" strokeWidth="1.7" />
        {/* Rosy cheek, eye & smile */}
        <circle cx="35.6" cy="18.6" r="1.4" fill="#1E1714" />
        <circle cx="34.5" cy="21.4" r="1.5" fill="#FB7185" fillOpacity="0.65" />
        <path d="M35 22.8C36.6 23.3 38 22.6 38.6 21.6" stroke="#1E1714" strokeWidth="1.3" strokeLinecap="round" />

        {/* Classic upturned Pilgrim Hat + White Shell */}
        <path d="M18 16.5C24 14 39 14 45 16.5" stroke="#2B1E17" strokeWidth="3.4" strokeLinecap="round" />
        <path
          d="M23 15.5C23 9.5 27 7 31.8 7C36.5 7 39.8 10 40.2 15.5H23Z"
          fill="#2B1E17"
          stroke="#1A120E"
          strokeWidth="1.4"
        />
        <path d="M32.5 9.2L30 13.5H35L32.5 9.2Z" fill="#FFFDF7" />
      </g>
    </svg>
  );
}

/**
 * Generates raw inline SVG HTML string for Leaflet divIcon markers (animated walking pilgrim on the map!).
 */
export function getWalkingPilgrimMapSvgHtml(facingLeft = false) {
  const flip = facingLeft ? 'transform: scaleX(-1);' : '';
  return `
    <svg width="46" height="46" viewBox="0 0 64 64" fill="none" class="pilgrim-walker-svg" style="${flip} filter: drop-shadow(0 4px 5px rgba(15,23,42,0.35));">
      <ellipse cx="31" cy="59" rx="16" ry="3.5" fill="#18231D" fill-opacity="0.28" />
      <g class="pilgrim-leg-back">
        <path d="M27 42L21 54" stroke="#3B2618" stroke-width="5.2" stroke-linecap="round" />
        <ellipse cx="19.5" cy="55.5" rx="5.2" ry="2.8" fill="#5A3921" />
      </g>
      <g class="pilgrim-leg-front">
        <path d="M34 42L40 54" stroke="#3B2618" stroke-width="5.2" stroke-linecap="round" />
        <ellipse cx="42" cy="55.5" rx="5.4" ry="2.8" fill="#5A3921" />
      </g>
      <g class="pilgrim-body-bob">
        <path d="M24 27C16 30 12 37 11 44C17 44 23 42 28 38Z" fill="#2D2018" stroke="#1D140F" stroke-width="1.5" stroke-linejoin="round" />
        <rect x="17" y="25" width="9" height="14" rx="4" fill="#D97736" stroke="#2B1D12" stroke-width="1.6" />
        <path d="M24 27H37L40 44H22L24 27Z" fill="#DFB982" stroke="#2B1D12" stroke-width="1.8" stroke-linejoin="round" />
        <rect x="23" y="36.5" width="15" height="3.2" rx="1.2" fill="#2B1D12" />
        <rect x="29.5" y="36.2" width="4" height="3.8" rx="0.8" fill="#F4B915" />
        <path d="M32 30.5L29.5 34.5H34.5L32 30.5Z" fill="#FFFDF7" stroke="#2B1D12" stroke-width="1.1" />
        <g class="pilgrim-staff-swing">
          <path d="M47 11L42 56" stroke="#633C1F" stroke-width="3.2" stroke-linecap="round" />
          <circle cx="49.5" cy="18.5" r="4.8" fill="#F4B915" stroke="#5A3921" stroke-width="1.5" />
          <circle cx="46.5" cy="15.5" r="2.7" fill="#F4B915" stroke="#5A3921" stroke-width="1.3" />
        </g>
        <path d="M35 30L44 35" stroke="#DFB982" stroke-width="4.6" stroke-linecap="round" />
        <circle cx="44.5" cy="35.3" r="2.8" fill="#FFD1B3" stroke="#2B1D12" stroke-width="1.3" />
        <circle cx="32" cy="19.5" r="7.5" fill="#FFD1B3" stroke="#2B1D12" stroke-width="1.7" />
        <circle cx="35.6" cy="18.6" r="1.4" fill="#1E1714" />
        <circle cx="34.5" cy="21.4" r="1.5" fill="#FB7185" fill-opacity="0.65" />
        <path d="M35 22.8C36.6 23.3 38 22.6 38.6 21.6" stroke="#1E1714" stroke-width="1.3" stroke-linecap="round" />
        <path d="M18 16.5C24 14 39 14 45 16.5" stroke="#2B1E17" stroke-width="3.4" stroke-linecap="round" />
        <path d="M23 15.5C23 9.5 27 7 31.8 7C36.5 7 39.8 10 40.2 15.5H23Z" fill="#2B1E17" stroke="#1A120E" stroke-width="1.4" />
        <path d="M32.5 9.2L30 13.5H35L32.5 9.2Z" fill="#FFFDF7" />
      </g>
    </svg>
  `;
}

/**
 * Illustrated SVG icons for all 13 real milestones along the Camino de Madrid -> Santiago.
 */
export function getMilestoneSvgMarkup(milestoneId, size = 20) {
  const s = size;
  const shapes = {
    madrid: `<circle cx="16" cy="16" r="12" fill="#F4B915" stroke="#2B1D12" stroke-width="2"/><circle cx="16" cy="16" r="7" fill="#FFFDF7" stroke="#2B1D12" stroke-width="1.6"/><text x="16" y="19.5" text-anchor="middle" font-size="8.5" font-weight="900" fill="#2B1D12" font-family="sans-serif">0</text>`,
    cercedilla: `<path d="M16 4L7 20H12L8 27H24L20 20H25L16 4Z" fill="#2E7D4F" stroke="#183D28" stroke-width="1.8" stroke-linejoin="round"/><rect x="14.2" y="26.5" width="3.6" height="3.5" fill="#6B4423"/>`,
    segovia: `<path d="M4 27V10H28V27H24V20C24 18.5 22.8 17.5 21.5 17.5C20.2 17.5 19 18.5 19 20V27H13V20C13 18.5 11.8 17.5 10.5 17.5C9.2 17.5 8 18.5 8 20V27H4Z" fill="#D9B382" stroke="#5A3E24" stroke-width="1.7" stroke-linejoin="round"/><path d="M4 15H28" stroke="#5A3E24" stroke-width="1.5"/>`,
    valladolid: `<path d="M6 27L11 12L16 27H6Z" fill="#4B9455" stroke="#204D2A" stroke-width="1.6"/><path d="M14 27L20 8L26 27H14Z" fill="#2E7D4F" stroke="#183D28" stroke-width="1.6"/><rect x="4" y="26" width="24" height="3" rx="1.5" fill="#C9A25B"/>`,
    rioseco: `<path d="M3 22C7 19 11 19 16 22C21 25 25 25 29 22V28H3V22Z" fill="#38BDF8"/><path d="M5 20V14C5 11 9 11 11 14H21C23 11 27 11 27 14V20" stroke="#785636" stroke-width="2.2" fill="#E5C89A"/>`,
    sahagun: `<circle cx="16" cy="16" r="12" fill="#1D4ED8" stroke="#1E3A8A" stroke-width="1.8"/><path d="M9 16H22M17 11L23 16L17 21" stroke="#F4B915" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
    leon: `<path d="M7 28V12L10 6L13 12V28H7ZM19 28V12L22 6L25 12V28H19Z" fill="#E9D8BE" stroke="#5A422B" stroke-width="1.6"/><rect x="12" y="14" width="8" height="14" fill="#F5EBDC" stroke="#5A422B" stroke-width="1.5"/><circle cx="16" cy="19" r="2.8" fill="#F4B915" stroke="#5A422B" stroke-width="1.3"/>`,
    astorga: `<path d="M6 28V14L11 9L16 14L21 9L26 14V28H6Z" fill="#E2D9CE" stroke="#475569" stroke-width="1.7" stroke-linejoin="round"/><path d="M14 28V22C14 20.8 15 20 16 20C17 20 18 20.8 18 22V28" fill="#644429"/>`,
    ponferrada: `<path d="M5 28V11H9V14H13V9H19V14H23V11H27V28H5Z" fill="#CBD5E1" stroke="#334155" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 28V21C13 19.3 14.3 18 16 18C17.7 18 19 19.3 19 21V28" fill="#7C2D12"/>`,
    cebreiro: `<path d="M5 27L16 11L27 27H5Z" fill="#D9A94E" stroke="#6B4423" stroke-width="1.8" stroke-linejoin="round"/><rect x="7" y="21" width="18" height="7" rx="1.5" fill="#94A3B8" stroke="#334155" stroke-width="1.6"/><rect x="14" y="23" width="4" height="5" fill="#4A2E1B"/>`,
    sarria: `<rect x="9" y="6" width="14" height="22" rx="3" fill="#E6E2D8" stroke="#475569" stroke-width="1.8"/><rect x="11.5" y="9" width="9" height="8" rx="1.5" fill="#1D4ED8"/><path d="M16 10.5L13.5 15.5H18.5L16 10.5Z" fill="#F4B915"/><path d="M12 21H20" stroke="#F4B915" stroke-width="2.4" stroke-linecap="round"/>`,
    arzua: `<circle cx="11" cy="14" r="6" fill="#2E7D4F" stroke="#164E30" stroke-width="1.6"/><circle cx="20" cy="13" r="6.5" fill="#45A362" stroke="#164E30" stroke-width="1.6"/><rect x="10" y="19" width="2.8" height="9" fill="#6B4423"/><rect x="19" y="19" width="2.8" height="9" fill="#6B4423"/>`,
    santiago: `<path d="M6 28V12L9.5 4L13 12V28H6ZM19 28V12L22.5 4L26 12V28H19Z" fill="#F4E6C8" stroke="#6B4423" stroke-width="1.6"/><rect x="12" y="14" width="8" height="14" fill="#FFFDF7" stroke="#6B4423" stroke-width="1.5"/><path d="M16 8V13M13.5 10.5H18.5" stroke="#D97706" stroke-width="2.2" stroke-linecap="round"/><path d="M14 28V22.5C14 21.3 15 20.5 16 20.5C17 20.5 18 21.3 18 22.5V28" fill="#6B4423"/>`,
  };

  return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" fill="none">${shapes[milestoneId] || shapes.sarria}</svg>`;
}

export function MilestoneSvgIcon({ milestoneId, size = 22, className = '' }) {
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: getMilestoneSvgMarkup(milestoneId, size) }}
    />
  );
}

/**
 * Illustrated SVG transport icons (zero emojis!)
 */
export function TransportSvg({ id, size = 24, className = '' }) {
  if (id === 'bici') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="9" cy="22" r="5.5" stroke="#1D4ED8" strokeWidth="2.4" fill="#EFF6FF" />
        <circle cx="23.5" cy="22" r="5.5" stroke="#1D4ED8" strokeWidth="2.4" fill="#EFF6FF" />
        <path d="M9 22L14.5 13H21L23.5 22M14.5 13L16 22H9M20 9.5H23.5M12 10.5H16" stroke="#1E3A8A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (id === 'patin') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="8.5" cy="24" r="3.2" fill="#D97706" stroke="#78350F" strokeWidth="2" />
        <circle cx="23.5" cy="24" r="3.2" fill="#D97706" stroke="#78350F" strokeWidth="2" />
        <path d="M8.5 24H20L23.5 24M21 21L19.5 8H24.5" stroke="#B45309" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  // andando
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="17" cy="6.5" r="3.2" fill="#1F5E43" />
      <path d="M15.5 11.5L13 18.5L9 26.5M15.5 11.5L18.5 18L22.5 26.5M11 16L15.5 12L21 15.5" stroke="#1F5E43" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Illustrated Scope Icons (Camino al cole / Fuera del cole)
 */
export function ScopeSvg({ id, size = 20, className = '' }) {
  if (id === 'fuera') {
    return <Trees className={className} style={{ width: size, height: size }} />;
  }
  return <School className={className} style={{ width: size, height: size }} />;
}

/**
 * Illustrated Eco Equivalency Icons (Tree, Avoided Car, Giant CO2 Balloon, Trophy, Streak)
 */
export function EcoSvg({ type, size = 24, className = '' }) {
  if (type === 'tree') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="14" y="20" width="4" height="9" rx="1.5" fill="#7C4F2B" />
        <circle cx="16" cy="13" r="7.5" fill="#2E7D4F" />
        <circle cx="11" cy="16" r="5" fill="#45A362" />
        <circle cx="21" cy="16" r="5" fill="#45A362" />
        <circle cx="16" cy="9" r="4.5" fill="#5BB86F" />
      </svg>
    );
  }
  if (type === 'car') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M6 19L8.5 12.5C9 11.2 10.2 10.5 11.5 10.5H20.5C21.8 10.5 23 11.2 23.5 12.5L26 19V24H6V19Z" fill="#F59E0B" stroke="#78350F" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M10.5 13H21.5L23 17H9L10.5 13Z" fill="#FEF3C7" />
        <circle cx="10.5" cy="24" r="2.8" fill="#1E293B" />
        <circle cx="21.5" cy="24" r="2.8" fill="#1E293B" />
        <path d="M5 7L27 27" stroke="#DC2626" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'balloon') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="16" cy="13" rx="8.5" ry="10" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.8" />
        <ellipse cx="13" cy="10" rx="2.2" ry="3.5" fill="#E0F2FE" transform="rotate(-18 13 10)" />
        <path d="M14.5 23.2H17.5L16 25.2L14.5 23.2Z" fill="#0369A1" />
        <path d="M16 25.2C15 27 17.2 28.5 16 30" stroke="#0369A1" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'streak') {
    return <Flame className={className} style={{ width: size, height: size }} />;
  }
  return <Award className={className} style={{ width: size, height: size }} />;
}

/**
 * Clean vector icons for Credencial del Peregrino stamps (zero emojis!)
 */
export function StampSvgIcon({ id, size = 24, className = '' }) {
  switch (id) {
    case 'first':
      return <Leaf className={className} style={{ width: size, height: size }} />;
    case 'walker':
      return <Footprints className={className} style={{ width: size, height: size }} />;
    case 'explorer':
      return <Compass className={className} style={{ width: size, height: size }} />;
    case 'hero':
      return <ScallopShellSvg size={size} className={className} />;
    case 'streak':
    default:
      return <Star className={className} style={{ width: size, height: size }} />;
  }
}

export { Lock, Target, Sparkles, Award, Backpack };
