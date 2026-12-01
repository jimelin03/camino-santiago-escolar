import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  STORAGE_KEY,
  LEGACY_STORAGE_KEY,
  createInitialState,
  createBlankNewYearState,
  createSampleEntries,
  pickAvatarForIndex,
} from '../data/defaults';
import { MILESTONES } from '../data/milestones';
import { getJourneyStatus } from '../utils/geo';
import { computeEcoMetrics } from '../utils/format';

function toLocalDayKey(dateInput) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function loadPersistedState() {
  const base = createInitialState();
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      return {
        ...base,
        ...parsed,
        school: { ...base.school, ...(parsed.school || {}) },
        classes: Array.isArray(parsed.classes) && parsed.classes.length > 0 ? parsed.classes : base.classes,
        students: Array.isArray(parsed.students) ? parsed.students : base.students,
        entries: Array.isArray(parsed.entries) ? parsed.entries : [],
        unlockedMilestoneIds: Array.isArray(parsed.unlockedMilestoneIds)
          ? parsed.unlockedMilestoneIds
          : ['madrid'],
      };
    }

    // Auto-migrate if teacher had data from the earlier single-HTML prototype
    const rawV1 = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (rawV1) {
      const legacy = JSON.parse(rawV1);
      if (Array.isArray(legacy.entries) && legacy.entries.length > 0) {
        return {
          ...base,
          onboarded: true,
          soundEnabled: legacy.soundEnabled ?? true,
          school: {
            ...base.school,
            name: legacy.schoolName || base.school.name,
            co2Factor: Number(legacy.co2Factor) || base.school.co2Factor,
          },
          entries: legacy.entries.map((e, i) => ({
            id: e.id || `migrated_${i}_${Date.now()}`,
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
    }
  } catch (err) {
    console.warn('Error cargando estado local:', err);
  }
  return base;
}

export function useCaminoStore() {
  const [state, setState] = useState(loadPersistedState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Error guardando en localStorage:', err);
    }
  }, [state]);

  // Derived totals, student stats, class stats, 14-day trend, streak & journey status
  const derived = useMemo(() => {
    let totalKm = 0;
    const byTransport = { andando: 0, bici: 0, patin: 0 };
    const byScope = { cole: 0, fuera: 0 };
    const classStats = {};
    const studentStats = {};
    const kmByDay = {};

    state.classes.forEach((cls) => {
      classStats[cls.id] = { km: 0, trips: 0, participantsCount: 0 };
    });
    state.students.forEach((st) => {
      studentStats[st.id] = {
        km: 0,
        trips: 0,
        byTransport: { andando: 0, bici: 0, patin: 0 },
        entries: [],
      };
    });

    const studentClassLookup = new Map(state.students.map((s) => [s.id, s.classId]));

    state.entries.forEach((entry) => {
      const km = Math.max(0, Number(entry.km) || 0);
      totalKm += km;
      if (byTransport[entry.transport] !== undefined) byTransport[entry.transport] += km;
      if (byScope[entry.scope] !== undefined) byScope[entry.scope] += km;

      const dayKey = toLocalDayKey(entry.date);
      if (dayKey && km > 0) {
        kmByDay[dayKey] = (kmByDay[dayKey] || 0) + km;
      }

      const ids = Array.isArray(entry.studentIds) ? entry.studentIds : [];
      if (ids.length > 0) {
        const share = Number(entry.kmPerStudent) || km / ids.length;
        const touchedClasses = new Set();
        ids.forEach((sid) => {
          if (studentStats[sid]) {
            studentStats[sid].km += share;
            studentStats[sid].trips += 1;
            if (studentStats[sid].byTransport[entry.transport] !== undefined) {
              studentStats[sid].byTransport[entry.transport] += share;
            }
            studentStats[sid].entries.push({ ...entry, studentKm: share });
          }
          const cid = studentClassLookup.get(sid) || entry.classId;
          if (cid && classStats[cid]) {
            classStats[cid].km += share;
            classStats[cid].participantsCount += 1;
            touchedClasses.add(cid);
          }
        });
        touchedClasses.forEach((cid) => {
          classStats[cid].trips += 1;
        });
      } else if (entry.classId && classStats[entry.classId]) {
        classStats[entry.classId].km += km;
        classStats[entry.classId].trips += 1;
      }
    });

    // Build last 14 calendar days series
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const dailySeries = [];
    for (let offset = 13; offset >= 0; offset--) {
      const d = new Date(today.getTime() - offset * 86400000);
      const key = toLocalDayKey(d);
      const km = Math.round((kmByDay[key] || 0) * 10) / 10;
      dailySeries.push({
        key,
        shortLabel: d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' }),
        weekday: d.toLocaleDateString('es-ES', { weekday: 'short' }).slice(0, 2),
        km,
        isToday: offset === 0,
      });
    }

    // Cooperative streak: consecutive active days ending today (or yesterday if nothing logged yet today)
    let streakDays = 0;
    const todayKey = toLocalDayKey(today);
    const startOffset = kmByDay[todayKey] > 0 ? 0 : 1;
    for (let offset = startOffset; offset < 365; offset++) {
      const d = new Date(today.getTime() - offset * 86400000);
      const key = toLocalDayKey(d);
      if ((kmByDay[key] || 0) > 0) {
        streakDays += 1;
      } else {
        break;
      }
    }

    const activeDaysCount = Object.keys(kmByDay).length;
    const last14DaysKm = Math.round(dailySeries.reduce((s, d) => s + d.km, 0) * 10) / 10;

    totalKm = Math.round(totalKm * 100) / 100;
    const journey = getJourneyStatus(totalKm);
    const eco = computeEcoMetrics(totalKm, state.school.co2Factor);

    return {
      totalKm,
      byTransport,
      byScope,
      classStats,
      studentStats,
      journey,
      eco,
      dailySeries,
      streakDays,
      activeDaysCount,
      last14DaysKm,
    };
  }, [state.entries, state.classes, state.students, state.school.co2Factor]);

  // Actions
  const updateSchool = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      onboarded: true,
      school: { ...prev.school, ...patch },
    }));
  }, []);

  const completeOnboarding = useCallback((schoolPatch, withDemoData = false) => {
    setState((prev) => {
      if (withDemoData) {
        const sampleBase = createInitialState();
        const nextEntries = createSampleEntries();
        const demoTotal = nextEntries.reduce((sum, e) => sum + (Number(e.km) || 0), 0);
        const unlocked = MILESTONES.filter((m) => demoTotal >= m.km || m.km === 0).map((m) => m.id);
        return {
          ...sampleBase,
          onboarded: true,
          soundEnabled: prev.soundEnabled,
          school: { ...sampleBase.school, ...schoolPatch },
          entries: nextEntries,
          unlockedMilestoneIds: unlocked,
        };
      }
      return {
        ...prev,
        onboarded: true,
        school: { ...prev.school, ...schoolPatch },
      };
    });
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const addEntry = useCallback(
    ({ kmPerStudent, totalKmOverride, transport, scope, studentIds = [], classId = null, note = '' }) => {
      const count = studentIds.length;
      const computedTotalKm =
        totalKmOverride !== undefined && totalKmOverride !== null
          ? Math.round(Number(totalKmOverride) * 100) / 100
          : Math.round(Number(kmPerStudent) * Math.max(1, count) * 100) / 100;

      const perStudent = count > 0 ? Math.round((computedTotalKm / count) * 1000) / 1000 : computedTotalKm;
      const previousKm = derived.totalKm;
      const newKm = Math.round((previousKm + computedTotalKm) * 100) / 100;

      const prevLaps = Math.floor(previousKm / 680);
      const nextLaps = Math.floor(newKm / 680);
      const completedNewLap = nextLaps > prevLaps;

      const prevLapKm = previousKm - prevLaps * 680;
      const nextLapKm = newKm - nextLaps * 680;

      let newlyCrossed = [];
      if (completedNewLap) {
        const santiago = MILESTONES[MILESTONES.length - 1];
        const earlyNewLap = MILESTONES.filter((m) => m.km > 0 && m.km < 680 && nextLapKm >= m.km);
        newlyCrossed = [santiago, ...earlyNewLap];
      } else {
        newlyCrossed = MILESTONES.filter(
          (m) => m.km > 0 && prevLapKm < m.km && nextLapKm >= m.km
        );
      }

      const newEntry = {
        id: 'e_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        date: new Date().toISOString(),
        km: computedTotalKm,
        kmPerStudent: perStudent,
        transport: transport || 'andando',
        scope: scope || 'cole',
        classId,
        studentIds,
        note: note.trim(),
      };

      setState((prev) => {
        const nextUnlocked = Array.from(
          new Set([
            ...prev.unlockedMilestoneIds,
            ...(nextLaps >= 1 ? MILESTONES.map((m) => m.id) : []),
            ...newlyCrossed.map((m) => m.id),
          ])
        );
        return {
          ...prev,
          entries: [...prev.entries, newEntry],
          unlockedMilestoneIds: nextUnlocked,
        };
      });

      return {
        entry: newEntry,
        previousKm,
        newKm,
        prevLapKm,
        nextLapKm,
        completedNewLap,
        completedLapsCount: nextLaps,
        newlyUnlockedMilestones: newlyCrossed,
      };
    },
    [derived.totalKm]
  );

  const deleteEntry = useCallback((entryId) => {
    setState((prev) => {
      const nextEntries = prev.entries.filter((e) => e.id !== entryId);
      const nextKm = nextEntries.reduce((acc, e) => acc + (Number(e.km) || 0), 0);
      const nextLaps = Math.floor(nextKm / 680);
      const nextLapKm = nextKm - nextLaps * 680;
      const nextUnlocked =
        nextLaps >= 1
          ? MILESTONES.map((m) => m.id)
          : MILESTONES.filter((m) => nextLapKm >= m.km || m.km === 0).map((m) => m.id);
      return {
        ...prev,
        entries: nextEntries,
        unlockedMilestoneIds: nextUnlocked,
      };
    });
  }, []);

  /**
   * Resets ONLY kilometers & laps while preserving school, logo, classes, and student profiles.
   */
  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...prev,
      entries: [],
      unlockedMilestoneIds: ['madrid'],
    }));
  }, []);

  /**
   * Full brand-new school year / different school factory reset:
   * clears school info, logo, classes, students, and entries, opening the welcome setup cleanly!
   */
  const resetEverythingFresh = useCallback(() => {
    setState(createBlankNewYearState());
  }, []);

  const replaceState = useCallback((nextState) => {
    const nextKm = (nextState.entries || []).reduce((acc, e) => acc + (Number(e.km) || 0), 0);
    const nextLaps = Math.floor(nextKm / 680);
    const unlocked =
      nextLaps >= 1
        ? MILESTONES.map((m) => m.id)
        : MILESTONES.filter((m) => nextKm >= m.km || m.km === 0).map((m) => m.id);
    setState({
      ...nextState,
      unlockedMilestoneIds: unlocked,
    });
  }, []);

  // Classes CRUD
  const addClass = useCallback((name, color = '#2E6B4E', icon = 'backpack') => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const newCls = {
      id: 'cls_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      name: trimmed,
      color,
      icon,
    };
    setState((prev) => ({ ...prev, classes: [...prev.classes, newCls] }));
    return newCls;
  }, []);

  const updateClass = useCallback((classId, patch) => {
    setState((prev) => ({
      ...prev,
      classes: prev.classes.map((c) => (c.id === classId ? { ...c, ...patch } : c)),
    }));
  }, []);

  const deleteClass = useCallback((classId) => {
    setState((prev) => {
      if (prev.classes.length <= 1) return prev;
      const remaining = prev.classes.filter((c) => c.id !== classId);
      const fallbackId = remaining[0].id;
      return {
        ...prev,
        classes: remaining,
        students: prev.students.map((s) =>
          s.classId === classId ? { ...s, classId: fallbackId } : s
        ),
      };
    });
  }, []);

  // Student Profiles CRUD
  const addStudent = useCallback((name, classId, avatarId) => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const newStudent = {
      id: 'stu_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      name: trimmed,
      classId,
      avatarId: avatarId || pickAvatarForIndex(Math.floor(Math.random() * 16)),
    };
    setState((prev) => ({ ...prev, students: [...prev.students, newStudent] }));
    return newStudent;
  }, []);

  const addStudentsBulk = useCallback((rawNames, classId) => {
    const names = rawNames
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (names.length === 0) return 0;

    setState((prev) => {
      const startIdx = prev.students.length;
      const created = names.map((name, i) => ({
        id: `stu_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 5)}`,
        name,
        classId,
        avatarId: pickAvatarForIndex(startIdx + i),
      }));
      return { ...prev, students: [...prev.students, ...created] };
    });
    return names.length;
  }, []);

  const updateStudent = useCallback((studentId, patch) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === studentId ? { ...s, ...patch } : s)),
    }));
  }, []);

  const deleteStudent = useCallback((studentId) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== studentId),
    }));
  }, []);

  return {
    state,
    derived,
    updateSchool,
    completeOnboarding,
    toggleSound,
    addEntry,
    deleteEntry,
    resetProgress,
    resetEverythingFresh,
    replaceState,
    addClass,
    updateClass,
    deleteClass,
    addStudent,
    addStudentsBulk,
    updateStudent,
    deleteStudent,
  };
}
