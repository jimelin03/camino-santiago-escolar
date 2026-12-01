export const TREE_CO2_PER_YEAR = 21; // ~21 kg CO2 absorbed by one mature tree in a year
export const KM_PER_CAR_TRIP = 5; // 5 km urban car trip
export const BALLOONS_PER_KG_CO2 = 10; // ~10 giant 50L balloons per 1 kg CO2

export function formatNum(num, decimals = 1) {
  const safe = Number.isFinite(Number(num)) ? Number(num) : 0;
  return safe.toLocaleString('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function formatDateLong(dateInput = new Date()) {
  try {
    const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    return d.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export function computeEcoMetrics(totalKm, co2Factor = 0.12) {
  const km = Math.max(0, Number(totalKm) || 0);
  const factor = Math.max(0.01, Number(co2Factor) || 0.12);
  const co2Kg = km * factor;
  const trees = co2Kg / TREE_CO2_PER_YEAR;
  const carTrips = Math.floor(km / KM_PER_CAR_TRIP);
  const giantBalloons = Math.round(co2Kg * BALLOONS_PER_KG_CO2);

  return {
    co2Kg,
    trees,
    carTrips,
    giantBalloons,
  };
}

export function getStudentBadges(studentKm, tripsCount) {
  const badges = [];
  if (tripsCount >= 1) badges.push({ id: 'first', icon: '🌱', label: 'Primer paso' });
  if (studentKm >= 5) badges.push({ id: 'walker', icon: '🥾', label: 'Caminante 5 km' });
  if (studentKm >= 15) badges.push({ id: 'explorer', icon: '🧭', label: 'Explorador 15 km' });
  if (studentKm >= 30) badges.push({ id: 'hero', icon: '🐚', label: 'Peregrino Eco 30 km' });
  if (tripsCount >= 10) badges.push({ id: 'streak', icon: '⭐', label: '10 recorridos' });
  return badges;
}
