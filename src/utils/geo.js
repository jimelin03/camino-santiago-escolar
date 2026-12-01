import { MILESTONES, TOTAL_KM, getBiomeForKm } from '../data/milestones.js';

/**
 * Interpolates exact [lat, lng] coordinates along the 13 milestones for any lap distance in [0, 680].
 */
export function getCoordsAtKm(lapKm) {
  const clamped = Math.max(0, Math.min(TOTAL_KM, lapKm));
  if (clamped <= 0) return MILESTONES[0].coords;
  if (clamped >= TOTAL_KM) return MILESTONES[MILESTONES.length - 1].coords;

  for (let i = 0; i < MILESTONES.length - 1; i++) {
    const a = MILESTONES[i];
    const b = MILESTONES[i + 1];
    if (clamped >= a.km && clamped <= b.km) {
      const span = b.km - a.km || 1;
      const t = (clamped - a.km) / span;
      return [
        a.coords[0] + (b.coords[0] - a.coords[0]) * t,
        a.coords[1] + (b.coords[1] - a.coords[1]) * t,
      ];
    }
  }
  return MILESTONES[MILESTONES.length - 1].coords;
}

/**
 * Returns polyline coordinates from fromLapKm to toLapKm within a single 0..680 km lap.
 */
export function getRouteSegmentCoords(fromLapKm, toLapKm) {
  const start = Math.max(0, Math.min(TOTAL_KM, fromLapKm));
  const end = Math.max(0, Math.min(TOTAL_KM, toLapKm));
  if (end <= start) return [getCoordsAtKm(start)];

  const pts = [getCoordsAtKm(start)];
  for (const m of MILESTONES) {
    if (m.km > start && m.km < end) {
      pts.push(m.coords);
    }
  }
  pts.push(getCoordsAtKm(end));
  return pts;
}

export function getFullRouteCoords() {
  return MILESTONES.map((m) => m.coords);
}

/**
 * Computes full journey status with INFINITE LAPS (Vueltas):
 * When totalKm reaches 680 km (Santiago), completedLaps increments and the pilgrim
 * restarts from Puerta del Sol, Madrid (Km 0) on the next lap while accumulating total km & laps!
 */
export function getJourneyStatus(totalKm) {
  const safeKm = Math.max(0, Number(totalKm) || 0);
  const completedLaps = Math.floor(safeKm / TOTAL_KM);
  const currentLap = completedLaps + 1;
  const lapKm = Math.round((safeKm - completedLaps * TOTAL_KM) * 100) / 100;

  const progressRatio = lapKm / TOTAL_KM;
  const progressPct = Math.min(100, progressRatio * 100);
  const remainingKm = Math.max(0, Math.round((TOTAL_KM - lapKm) * 100) / 100);

  let currentMilestone = MILESTONES[0];
  let nextMilestone = MILESTONES[1];

  for (let i = 0; i < MILESTONES.length - 1; i++) {
    if (lapKm >= MILESTONES[i].km) {
      currentMilestone = MILESTONES[i];
      nextMilestone = MILESTONES[i + 1];
    }
  }

  const kmToNext = nextMilestone ? Math.max(0, Math.round((nextMilestone.km - lapKm) * 100) / 100) : 0;
  const stageSpan = nextMilestone ? nextMilestone.km - currentMilestone.km : 1;
  const stagePct = nextMilestone
    ? Math.min(100, Math.max(0, ((lapKm - currentMilestone.km) / stageSpan) * 100))
    : 100;

  // Milestones reached in the CURRENT lap (for live map trail & progress bar)
  const lapReachedMilestones = MILESTONES.filter((m) => lapKm >= m.km || m.km === 0);
  // Historically unlocked milestones (all 13 remain readable once at least 1 lap is completed)
  const unlockedMilestones = completedLaps >= 1 ? MILESTONES : lapReachedMilestones;

  const currentCoords = getCoordsAtKm(lapKm);
  const biome = getBiomeForKm(lapKm);

  return {
    totalKm: safeKm,
    completedLaps,
    currentLap,
    lapKm,
    progressRatio,
    progressPct,
    remainingKm,
    currentMilestone,
    nextMilestone,
    kmToNext,
    stagePct,
    lapReachedMilestones,
    unlockedMilestones,
    currentCoords,
    biome,
    hasCompletedAtLeastOneLap: completedLaps >= 1,
  };
}
