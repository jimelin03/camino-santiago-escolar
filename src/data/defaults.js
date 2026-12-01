import { STUDENT_AVATARS } from './avatars';

export const STORAGE_KEY = 'camino_santiago_escolar_v2';
export const LEGACY_STORAGE_KEY = 'camino_santiago_escolar_v1';

export const DEFAULT_CLASSES = [
  { id: 'cls_3a', name: '3.º Primaria A', color: '#2E6B4E', icon: '🌿' },
  { id: 'cls_4a', name: '4.º Primaria A', color: '#2563EB', icon: '🚲' },
  { id: 'cls_5a', name: '5.º Primaria A', color: '#D98A16', icon: '⭐' },
];

export const SAMPLE_STUDENTS = [
  { id: 'stu_1', name: 'Lucía', classId: 'cls_3a', avatarId: 'minty' },
  { id: 'stu_2', name: 'Mateo', classId: 'cls_3a', avatarId: 'sky' },
  { id: 'stu_3', name: 'Sofía', classId: 'cls_3a', avatarId: 'berry' },
  { id: 'stu_4', name: 'Hugo', classId: 'cls_3a', avatarId: 'sunny' },
  { id: 'stu_5', name: 'Valeria', classId: 'cls_3a', avatarId: 'lila' },
  { id: 'stu_6', name: 'Leo', classId: 'cls_3a', avatarId: 'tangerine' },
  { id: 'stu_7', name: 'Martina', classId: 'cls_4a', avatarId: 'aqua' },
  { id: 'stu_8', name: 'Daniel', classId: 'cls_4a', avatarId: 'indigo' },
  { id: 'stu_9', name: 'Julia', classId: 'cls_4a', avatarId: 'coral' },
  { id: 'stu_10', name: 'Pablo', classId: 'cls_4a', avatarId: 'lime' },
  { id: 'stu_11', name: 'Emma', classId: 'cls_5a', avatarId: 'gold' },
  { id: 'stu_12', name: 'Álvaro', classId: 'cls_5a', avatarId: 'ocean' },
  { id: 'stu_13', name: 'Carla', classId: 'cls_5a', avatarId: 'plum' },
  { id: 'stu_14', name: 'Nico', classId: 'cls_5a', avatarId: 'emerald' },
];

export function createInitialState() {
  const targetDate = new Date();
  targetDate.setMonth(targetDate.getMonth() + 3);
  const isoGoal = targetDate.toISOString().slice(0, 10);

  return {
    version: 2,
    onboarded: false,
    school: {
      name: 'CEIP Camino Verde',
      city: 'Madrid',
      shieldId: 'shell',
      logoDataUrl: null,
      themeId: 'forest',
      co2Factor: 0.12,
      targetDate: isoGoal,
      cooperativeOnlyDisplay: false,
    },
    soundEnabled: true,
    unlockedMilestoneIds: ['madrid'],
    classes: DEFAULT_CLASSES,
    students: SAMPLE_STUDENTS,
    entries: [],
  };
}

export function createSampleEntries() {
  const now = Date.now();
  const hour = 3600 * 1000;
  return [
    {
      id: 'demo_1',
      date: new Date(now - 72 * hour).toISOString(),
      km: 18.5,
      kmPerStudent: 4.625,
      transport: 'andando',
      scope: 'cole',
      classId: 'cls_3a',
      studentIds: ['stu_1', 'stu_2', 'stu_3', 'stu_4'],
      note: 'Semana de inicio andando al cole',
    },
    {
      id: 'demo_2',
      date: new Date(now - 48 * hour).toISOString(),
      km: 26,
      kmPerStudent: 6.5,
      transport: 'bici',
      scope: 'fuera',
      classId: 'cls_4a',
      studentIds: ['stu_7', 'stu_8', 'stu_9', 'stu_10'],
      note: 'Ruta familiar en bici por el parque',
    },
    {
      id: 'demo_3',
      date: new Date(now - 20 * hour).toISOString(),
      km: 22,
      kmPerStudent: 5.5,
      transport: 'patin',
      scope: 'cole',
      classId: 'cls_5a',
      studentIds: ['stu_11', 'stu_12', 'stu_13', 'stu_14'],
      note: 'Patinete y caminata matinal',
    },
  ];
}

export function pickAvatarForIndex(idx) {
  return STUDENT_AVATARS[idx % STUDENT_AVATARS.length].id;
}
