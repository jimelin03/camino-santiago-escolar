import { createInitialState } from '../data/defaults';
import { exportJournalMediaMap, restoreJournalMediaMap } from './journalMedia';

export function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function exportBackupJson(state) {
  const safeName = (state.school?.name || 'colegio')
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_|_$/g, '');
  const photoIds = (state.journalPosts || []).map((p) => p.photoId).filter(Boolean);
  const journalMedia = await exportJournalMediaMap(photoIds);
  const payload = {
    ...state,
    journalMedia,
  };
  const json = JSON.stringify(payload, null, 2);
  downloadFile(json, `camino_santiago_${safeName || 'copia'}.json`, 'application/json');
}

export function exportEntriesCsv(state) {
  const studentMap = new Map(state.students.map((s) => [s.id, s.name]));
  const classMap = new Map(state.classes.map((c) => [c.id, c.name]));

  const headers = [
    'Fecha',
    'Clase',
    'Participantes',
    'Transporte',
    'Ámbito',
    'Distancia total (km)',
    'CO2 ahorrado (kg)',
    'Nota',
  ];

  const rows = state.entries.map((entry) => {
    const clsName = classMap.get(entry.classId) || 'Todo el colegio';
    const names = (entry.studentIds || [])
      .map((id) => studentMap.get(id))
      .filter(Boolean)
      .join(', ');
    const co2 = (Number(entry.km) || 0) * (state.school.co2Factor || 0.12);
    return [
      new Date(entry.date).toLocaleString('es-ES'),
      `"${clsName.replace(/"/g, '""')}"`,
      `"${(names || 'Aportación grupal').replace(/"/g, '""')}"`,
      entry.transport,
      entry.scope === 'cole' ? 'Camino al cole' : 'Fuera del cole',
      String(entry.km).replace('.', ','),
      co2.toFixed(2).replace('.', ','),
      `"${(entry.note || '').replace(/"/g, '""')}"`,
    ];
  });

  const csv = '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
  downloadFile(csv, 'diario_camino_santiago_escolar.csv', 'text/csv;charset=utf-8;');
}

/**
 * Validates and normalizes either v2 JSON backups (with optional journalMedia) or legacy v1 HTML prototype JSON backups.
 */
export async function parseImportedBackup(rawText) {
  const parsed = JSON.parse(rawText);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Archivo JSON no válido');
  }

  const base = createInitialState();

  // v2 format
  if (parsed.version === 2 && parsed.school && Array.isArray(parsed.entries)) {
    if (parsed.journalMedia && typeof parsed.journalMedia === 'object') {
      await restoreJournalMediaMap(parsed.journalMedia);
    }
    const { journalMedia: _ignored, ...rest } = parsed;
    return {
      ...base,
      ...rest,
      onboarded: true,
      school: { ...base.school, ...parsed.school },
      classes: Array.isArray(parsed.classes) && parsed.classes.length > 0 ? parsed.classes : base.classes,
      students: Array.isArray(parsed.students) ? parsed.students : base.students,
      entries: parsed.entries,
      journalPosts: Array.isArray(parsed.journalPosts) ? parsed.journalPosts : [],
      journalUserReactions:
        parsed.journalUserReactions && typeof parsed.journalUserReactions === 'object'
          ? parsed.journalUserReactions
          : {},
    };
  }

  // Legacy v1 prototype format migration
  if (Array.isArray(parsed.entries)) {
    return {
      ...base,
      onboarded: true,
      soundEnabled: parsed.soundEnabled ?? true,
      school: {
        ...base.school,
        name: parsed.schoolName || base.school.name,
        co2Factor: Number(parsed.co2Factor) || base.school.co2Factor,
      },
      entries: parsed.entries.map((e, idx) => ({
        id: e.id || `legacy_${Date.now()}_${idx}`,
        date: e.date || new Date().toISOString(),
        km: Number(e.km) || 0,
        kmPerStudent: Number(e.km) || 0,
        transport: e.transport || 'andando',
        scope: e.scope || 'cole',
        classId: null,
        studentIds: [],
        note: e.note || '',
      })),
    };
  }

  throw new Error('No se encontraron registros compatibles en el archivo.');
}
