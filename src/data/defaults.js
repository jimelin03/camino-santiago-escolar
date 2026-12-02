import { STUDENT_AVATARS } from './avatars';

export const STORAGE_KEY = 'camino_santiago_escolar_v2';
export const LEGACY_STORAGE_KEY = 'camino_santiago_escolar_v1';

export function pickAvatarForIndex(index) {
  return STUDENT_AVATARS[index % STUDENT_AVATARS.length].id;
}

export function createInitialState() {
  return {
    version: 2,
    onboarded: false,
    soundEnabled: true,
    school: {
      name: 'CEIP Camino Verde',
      city: 'Madrid',
      logoDataUrl: null,
      themeId: 'forest',
      co2Factor: 0.12,
      teacherPin: '12345',
      targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      cooperativeOnlyDisplay: false,
      journalRequireApproval: false,
    },
    classes: [
      { id: 'cls_3a', name: '3.º Primaria A', color: '#2E6B4E', icon: 'leaf' },
      { id: 'cls_4a', name: '4.º Primaria A', color: '#2563EB', icon: 'bike' },
      { id: 'cls_5a', name: '5.º Primaria A', color: '#D98A16', icon: 'star' },
    ],
    students: [
      { id: 'stu_1', name: 'Lucía', classId: 'cls_3a', avatarId: 'minty' },
      { id: 'stu_2', name: 'Mateo', classId: 'cls_3a', avatarId: 'sky' },
      { id: 'stu_3', name: 'Sofía', classId: 'cls_3a', avatarId: 'berry' },
      { id: 'stu_4', name: 'Hugo', classId: 'cls_3a', avatarId: 'sunny' },
      { id: 'stu_5', name: 'Valeria', classId: 'cls_3a', avatarId: 'grape' },
      { id: 'stu_6', name: 'Leo', classId: 'cls_3a', avatarId: 'coral' },
      { id: 'stu_7', name: 'Martina', classId: 'cls_4a', avatarId: 'aqua' },
      { id: 'stu_8', name: 'Daniel', classId: 'cls_4a', avatarId: 'indigo' },
      { id: 'stu_9', name: 'Julia', classId: 'cls_4a', avatarId: 'rose' },
      { id: 'stu_10', name: 'Pablo', classId: 'cls_4a', avatarId: 'lime' },
      { id: 'stu_11', name: 'Emma', classId: 'cls_5a', avatarId: 'amber' },
      { id: 'stu_12', name: 'Álvaro', classId: 'cls_5a', avatarId: 'teal' },
      { id: 'stu_13', name: 'Carla', classId: 'cls_5a', avatarId: 'violet' },
      { id: 'stu_14', name: 'Nico', classId: 'cls_5a', avatarId: 'ocean' },
    ],
    entries: [],
    journalPosts: [],
    journalUserReactions: {},
    unlockedMilestoneIds: ['madrid'],
  };
}

/**
 * Clean slate state for a brand-new school year or a different school (zero students, 1 starter class, no logo, welcome wizard open).
 */
export function createBlankNewYearState() {
  return {
    version: 2,
    onboarded: false,
    soundEnabled: true,
    school: {
      name: '',
      city: '',
      logoDataUrl: null,
      themeId: 'forest',
      co2Factor: 0.12,
      teacherPin: '12345',
      targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      cooperativeOnlyDisplay: false,
      journalRequireApproval: false,
    },
    classes: [{ id: 'cls_nueva_1', name: 'Mi primera clase', color: '#2E6B4E', icon: 'leaf' }],
    students: [],
    entries: [],
    journalPosts: [],
    journalUserReactions: {},
    unlockedMilestoneIds: ['madrid'],
  };
}

/**
 * Optional demo data for teachers testing the whiteboard immediately (reaches Cercedilla, Km 66.5 across several days).
 */
export function createSampleEntries() {
  const now = Date.now();
  const day = 86400000;
  return [
    {
      id: 'demo_1',
      date: new Date(now - 5 * day).toISOString(),
      km: 18,
      kmPerStudent: 3,
      transport: 'andando',
      scope: 'cole',
      classId: 'cls_3a',
      studentIds: ['stu_1', 'stu_2', 'stu_3', 'stu_4', 'stu_5', 'stu_6'],
      note: 'Primera salida caminando al cole',
    },
    {
      id: 'demo_2',
      date: new Date(now - 3 * day).toISOString(),
      km: 24,
      kmPerStudent: 6,
      transport: 'bici',
      scope: 'cole',
      classId: 'cls_4a',
      studentIds: ['stu_7', 'stu_8', 'stu_9', 'stu_10'],
      note: 'Bicibús escolar semanal',
    },
    {
      id: 'demo_3',
      date: new Date(now - 2 * day).toISOString(),
      km: 12.5,
      kmPerStudent: 3.125,
      transport: 'patin',
      scope: 'fuera',
      classId: 'cls_5a',
      studentIds: ['stu_11', 'stu_12', 'stu_13', 'stu_14'],
      note: 'Ruta en patinete por el parque',
    },
    {
      id: 'demo_4',
      date: new Date(now - 1 * day).toISOString(),
      km: 12,
      kmPerStudent: 2,
      transport: 'andando',
      scope: 'cole',
      classId: 'cls_3a',
      studentIds: ['stu_1', 'stu_2', 'stu_3', 'stu_4', 'stu_5', 'stu_6'],
      note: 'Llegada a Cercedilla en equipo',
    },
  ];
}
