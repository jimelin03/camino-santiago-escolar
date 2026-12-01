import { getJourneyStatus } from './geo';
import { computeEcoMetrics } from './format';

const PUBLIC_FALLBACK_BASE = 'https://jimelin03.github.io/camino-santiago-escolar/';

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(b64url) {
  let b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) b64 += '=';
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Encodes ONLY safe collective school progress into a compact URL payload.
 * ZERO student names, ZERO individual stats, ZERO class rankings, ZERO passwords.
 */
export function encodeFamilySnapshot(school, derived) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const payload = {
    v: 1,
    n: (school.name || 'Nuestro Centro Escolar').slice(0, 60),
    c: (school.city || '').slice(0, 40),
    t: school.themeId || 'forest',
    g: Math.round((Number(school.co2Factor) || 0.12) * 1000),
    td: school.targetDate || '',
    k: Math.round((Number(derived.totalKm) || 0) * 10) / 10,
    tr: [
      Math.round((derived.byTransport?.andando || 0) * 10) / 10,
      Math.round((derived.byTransport?.bici || 0) * 10) / 10,
      Math.round((derived.byTransport?.patin || 0) * 10) / 10,
    ],
    sc: [
      Math.round((derived.byScope?.cole || 0) * 10) / 10,
      Math.round((derived.byScope?.fuera || 0) * 10) / 10,
    ],
    d: (derived.dailySeries || []).slice(-14).map((x) => Math.round((x.km || 0) * 10) / 10),
    st: derived.streakDays || 0,
    ad: derived.activeDaysCount || 0,
    dt: todayIso,
  };
  return toBase64Url(JSON.stringify(payload));
}

export function isLocalhostOrigin() {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

export function buildFamilyShareUrl(school, derived, usePublicDomainIfLocal = true) {
  const encoded = encodeFamilySnapshot(school, derived);
  let baseUrl = PUBLIC_FALLBACK_BASE;
  if (typeof window !== 'undefined') {
    if (!isLocalhostOrigin() || !usePublicDomainIfLocal) {
      baseUrl = `${window.location.origin}${window.location.pathname}`;
    }
  }
  return `${baseUrl}?familia=${encoded}`;
}

/**
 * Parses ?familia=... from current URL and reconstructs a full read-only snapshot
 * compatible with all visual components (never touches localStorage!).
 */
export function parseFamilySnapshotFromUrl() {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('familia');
    if (!raw) return null;

    const json = JSON.parse(fromBase64Url(raw));
    if (!json || typeof json.k !== 'number') return null;

    const grams = Math.max(10, Math.min(500, Number(json.g) || 120));
    const co2Factor = Math.round((grams / 1000) * 10000) / 10000;
    const totalKm = Math.max(0, Number(json.k) || 0);

    const school = {
      name: String(json.n || 'Nuestro Centro Escolar'),
      city: String(json.c || ''),
      logoDataUrl: null,
      themeId: String(json.t || 'forest'),
      co2Factor,
      teacherPin: '12345',
      targetDate: String(json.td || ''),
      cooperativeOnlyDisplay: true,
    };

    // Reconstruct 14-day calendar series anchored on snapshot date (dt)
    const anchorDate = json.dt ? new Date(`${json.dt}T12:00:00`) : new Date();
    const safeAnchor = Number.isNaN(anchorDate.getTime()) ? new Date() : anchorDate;
    const rawDays = Array.isArray(json.d) ? json.d : [];
    const padded = Array.from({ length: 14 }, (_, idx) => {
      const fromEnd = 14 - rawDays.length;
      const val = idx >= fromEnd ? Number(rawDays[idx - fromEnd]) || 0 : 0;
      const offset = 13 - idx;
      const d = new Date(safeAnchor.getTime() - offset * 86400000);
      return {
        key: d.toISOString().slice(0, 10),
        shortLabel: d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' }),
        weekday: d.toLocaleDateString('es-ES', { weekday: 'short' }).slice(0, 2),
        km: Math.round(val * 10) / 10,
        isToday: offset === 0,
      };
    });

    const tr = Array.isArray(json.tr) ? json.tr : [totalKm, 0, 0];
    const sc = Array.isArray(json.sc) ? json.sc : [totalKm, 0];
    const last14DaysKm = Math.round(padded.reduce((acc, x) => acc + x.km, 0) * 10) / 10;

    const derived = {
      totalKm,
      byTransport: {
        andando: Number(tr[0]) || 0,
        bici: Number(tr[1]) || 0,
        patin: Number(tr[2]) || 0,
      },
      byScope: {
        cole: Number(sc[0]) || 0,
        fuera: Number(sc[1]) || 0,
      },
      classStats: {},
      studentStats: {},
      journey: getJourneyStatus(totalKm),
      eco: computeEcoMetrics(totalKm, co2Factor),
      dailySeries: padded,
      streakDays: Math.max(0, Number(json.st) || 0),
      activeDaysCount: Math.max(0, Number(json.ad) || 0),
      last14DaysKm,
    };

    const updatedLabel = safeAnchor.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    return {
      school,
      derived,
      updatedLabel,
    };
  } catch (err) {
    console.warn('No se pudo leer el enlace de Vista Familias:', err);
    return null;
  }
}
