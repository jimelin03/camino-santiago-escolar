import React, { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { useCaminoStore } from './hooks/useCaminoStore';
import { getThemeById } from './data/avatars';
import { playChime } from './utils/sound';
import { formatNum } from './utils/format';
import { exportBackupJson, exportEntriesCsv, parseImportedBackup } from './utils/export';

import Header from './components/Header';
import StageShowcase from './components/StageShowcase';
import StageProgressMap from './components/StageProgressMap';
import TopHud from './components/TopHud';
import ClassroomDojo from './components/ClassroomDojo';
import MobilityBreakdown from './components/MobilityBreakdown';
import HistoryDrawer from './components/HistoryDrawer';
import StudentAwardModal from './components/StudentAwardModal';
import StudentProfileModal from './components/StudentProfileModal';
import ManageRosterModal from './components/ManageRosterModal';
import MilestoneModal from './components/MilestoneModal';
import SchoolSetupModal from './components/SchoolSetupModal';
import CompostelaModal from './components/CompostelaModal';
import ConfettiCanvas from './components/ConfettiCanvas';

export default function App() {
  const {
    state,
    derived,
    updateSchool,
    completeOnboarding,
    toggleSound,
    addEntry,
    deleteEntry,
    resetProgress,
    replaceState,
    addClass,
    updateClass,
    deleteClass,
    addStudent,
    addStudentsBulk,
    updateStudent,
    deleteStudent,
  } = useCaminoStore();

  // View & Slide-Over Drawer State
  const [viewMode, setViewMode] = useState('3d'); // '3d' | 'map' | 'split'
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [diplomaState, setDiplomaState] = useState({ open: false, studentId: null });
  const [resetModalOpen, setResetModalOpen] = useState(false);

  // ClassDojo & Registration Modals State
  const [awardTarget, setAwardTarget] = useState({
    open: false,
    students: [],
    classId: null,
    pickerMode: false,
  });
  const [profileStudentId, setProfileStudentId] = useState(null);
  const [rosterModal, setRosterModal] = useState({ open: false, classId: null });

  // Educational Milestone & Celebration State
  const [activeMilestone, setActiveMilestone] = useState({
    milestone: null,
    isNew: false,
    completedLapCount: 0,
  });
  const [confettiKey, setConfettiKey] = useState(0);
  const [boostSignal, setBoostSignal] = useState(0);
  const [celebrateSignal, setCelebrateSignal] = useState(0);
  const [lastAddedInfo, setLastAddedInfo] = useState(null);
  const [cinematicSignal, setCinematicSignal] = useState(0);
  const [lastStepRange, setLastStepRange] = useState(null);
  const [recentlyPoppedIds, setRecentlyPoppedIds] = useState([]);
  const [toasts, setToasts] = useState([]);

  const activeTheme = getThemeById(state.school.themeId);

  // Sync dynamic CSS variables for multi-school branding
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--school-primary', activeTheme.primary);
    root.style.setProperty('--school-primary-dark', activeTheme.dark);
    root.style.setProperty('--school-primary-light', activeTheme.light);
    root.style.setProperty('--school-primary-soft', activeTheme.soft);
  }, [activeTheme]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  // Main Award Handler (called from StudentAwardModal)
  const handleConfirmAward = useCallback(
    (payload) => {
      const result = addEntry(payload);
      const { entry, prevLapKm, nextLapKm, completedNewLap, completedLapsCount, newlyUnlockedMilestones } =
        result;

      const co2 = entry.km * state.school.co2Factor;
      const whoLabel =
        payload.studentIds.length === 1
          ? state.students.find((s) => s.id === payload.studentIds[0])?.name
          : payload.studentIds.length > 1
            ? `${payload.studentIds.length} alumnos`
            : 'En equipo';

      // Pop avatars on the ClassDojo grid
      if (payload.studentIds.length > 0) {
        setRecentlyPoppedIds(payload.studentIds);
        setTimeout(() => setRecentlyPoppedIds([]), 700);
      }

      // Boost 3D Pilgrim Couple & show floating badge
      setLastAddedInfo({ km: entry.km, co2, who: whoLabel });
      setBoostSignal((n) => n + 1);

      // Update Map animated range (wrap cleanly if lap rolled over)
      setLastStepRange({
        fromLapKm: completedNewLap ? 0 : prevLapKm,
        toLapKm: nextLapKm,
      });
      if (viewMode === 'map' || viewMode === 'split') {
        setCinematicSignal((n) => n + 1);
      }

      // Celebrations: Lap Completed (Santiago!) > New Milestone > Normal Step
      if (completedNewLap) {
        playChime('victory', state.soundEnabled);
        setConfettiKey((k) => k + 1);
        setCelebrateSignal((n) => n + 1);
        const santiagoMs = newlyUnlockedMilestones[0];
        if (santiagoMs) {
          setActiveMilestone({
            milestone: santiagoMs,
            isNew: true,
            completedLapCount: completedLapsCount,
          });
        }
        showToast(
          `🏆 ¡Vuelta ${completedLapsCount} completada en Santiago! Empezamos la Vuelta ${completedLapsCount + 1} desde Madrid.`
        );
      } else if (newlyUnlockedMilestones.length > 0) {
        playChime('milestone', state.soundEnabled);
        setConfettiKey((k) => k + 1);
        setCelebrateSignal((n) => n + 1);
        const latest = newlyUnlockedMilestones[newlyUnlockedMilestones.length - 1];
        setActiveMilestone({
          milestone: latest,
          isNew: true,
          completedLapCount: derived.journey.completedLaps,
        });
        showToast(`✨ ¡Hito desbloqueado: ${latest.shortName}! (+${formatNum(entry.km, 1)} km)`);
      } else {
        playChime('step', state.soundEnabled);
        showToast(`¡+${formatNum(entry.km, 1)} km sumados al Camino por ${whoLabel}!`);
      }
    },
    [
      addEntry,
      state.school.co2Factor,
      state.students,
      state.soundEnabled,
      viewMode,
      derived.journey.completedLaps,
      showToast,
    ]
  );

  const handleTriggerMapTour = useCallback(() => {
    if (viewMode === '3d') {
      setViewMode('map');
    }
    setCinematicSignal((n) => n + 1);
  }, [viewMode]);

  const handleExportCsv = useCallback(() => {
    if (state.entries.length === 0) {
      showToast('Aún no hay registros para exportar.', 'error');
      return;
    }
    exportEntriesCsv(state);
    showToast('Diario exportado en formato CSV.');
  }, [state, showToast]);

  const handleExportJson = useCallback(() => {
    exportBackupJson(state);
    showToast('Copia de seguridad JSON descargada (incluye escudo, clases y perfiles).');
  }, [state, showToast]);

  const handleImportJson = useCallback(
    (rawText) => {
      try {
        const imported = parseImportedBackup(rawText);
        replaceState(imported);
        showToast('Copia de seguridad importada correctamente.');
      } catch (err) {
        showToast(err.message || 'El archivo JSON no es válido.', 'error');
      }
    },
    [replaceState, showToast]
  );

  const profileStudent = profileStudentId
    ? state.students.find((s) => s.id === profileStudentId) || null
    : null;

  const openMilestoneModal = useCallback(
    (ms) =>
      setActiveMilestone({
        milestone: ms,
        isNew: false,
        completedLapCount: derived.journey.completedLaps,
      }),
    [derived.journey.completedLaps]
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Confetti overlay */}
      <ConfettiCanvas triggerKey={confettiKey} />

      {/* Top School Header with Custom Logo, Prominent "+ Registrar pasos" CTA & Drawer Triggers */}
      <Header
        school={state.school}
        journey={derived.journey}
        entriesCount={state.entries.length}
        soundEnabled={state.soundEnabled}
        onToggleSound={toggleSound}
        onOpenQuickRegister={() => {
          playChime('pop', state.soundEnabled);
          setAwardTarget({
            open: true,
            students: [],
            classId: state.classes[0]?.id || null,
            pickerMode: true,
          });
        }}
        onOpenRosterDrawer={() => setRosterModal({ open: true, classId: state.classes[0]?.id || null })}
        onOpenHistoryDrawer={() => setHistoryOpen(true)}
        onOpenSettingsDrawer={() => setSettingsOpen(true)}
        onOpenDiploma={() => setDiplomaState({ open: true, studentId: null })}
      />

      {/* Whiteboard-First Main Content */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 flex-1 space-y-5">
        {/* 1. HERO PROTAGONIST STAGE: 3D Cartoon Pilgrim Couple & Interactive Map */}
        <StageShowcase
          viewMode={viewMode}
          onChangeViewMode={(nextMode) => {
            setViewMode(nextMode);
            if (nextMode === 'map') {
              setCinematicSignal((n) => n + 1);
            }
          }}
          journey={derived.journey}
          themePrimary={activeTheme.primary}
          boostSignal={boostSignal}
          celebrateSignal={celebrateSignal}
          lastAddedInfo={lastAddedInfo}
          cinematicSignal={cinematicSignal}
          lastStepRange={lastStepRange}
          onTriggerMapTour={handleTriggerMapTour}
          onSelectMilestone={openMilestoneModal}
        />

        {/* 2. VISUAL HORIZONTAL "MAPA DE ETAPAS" (0 -> 680 km) */}
        <StageProgressMap journey={derived.journey} onSelectMilestone={openMilestoneModal} />

        {/* 3. ANIMATED EDUCATIONAL HUD (Distance + Laps, CO2 + Kid Equivalencies, Current Stage) */}
        <TopHud
          journey={derived.journey}
          eco={derived.eco}
          school={state.school}
          onSelectMilestone={openMilestoneModal}
        />

        {/* 4. CLASSROOMS & STUDENT PROFILES BOARD */}
        <ClassroomDojo
          classes={state.classes}
          students={state.students}
          studentStats={derived.studentStats}
          classStats={derived.classStats}
          cooperativeOnlyDisplay={state.school.cooperativeOnlyDisplay}
          recentlyPoppedIds={recentlyPoppedIds}
          onOpenAwardForStudents={(selectedStudents, clsId) => {
            playChime('pop', state.soundEnabled);
            setAwardTarget({
              open: true,
              students: selectedStudents,
              classId: clsId,
              pickerMode: false,
            });
          }}
          onOpenStudentProfile={(student) => setProfileStudentId(student.id)}
          onOpenManageRoster={(clsId) => setRosterModal({ open: true, classId: clsId })}
        />

        {/* 5. COOPERATIVE MOBILITY & CLASS BREAKDOWN */}
        <MobilityBreakdown
          totalKm={derived.totalKm}
          byTransport={derived.byTransport}
          byScope={derived.byScope}
          classes={state.classes}
          classStats={derived.classStats}
          cooperativeOnlyDisplay={state.school.cooperativeOnlyDisplay}
        />
      </main>

      {/* Footer */}
      <footer className="py-5 px-4 text-center text-xs font-bold text-slate-400">
        El Camino de Santiago Escolar · Ruta fija Puerta del Sol (Madrid, Km 0) → Santiago de Compostela (680 km · Vueltas infinitas) · 100 % libre y sin servidores externos
      </footer>

      {/* Toast Stack */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-2xl shadow-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 text-white ${
              t.type === 'error' ? 'bg-red-600' : 'bg-slate-900 border border-amber-400/50'
            }`}
          >
            {t.type === 'error' ? (
              <XCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {/* SLIDE-OVER DRAWERS & MODALS */}
      {/* 1. First-time Welcome Wizard OR School Settings & Custom Logo SlideDrawer */}
      <SchoolSetupModal
        isOpen={!state.onboarded || settingsOpen}
        isWelcome={!state.onboarded}
        school={state.school}
        onClose={() => setSettingsOpen(false)}
        onSave={(patch) => {
          if (!state.onboarded) {
            completeOnboarding(patch, false);
            showToast(`¡Bienvenidos, ${patch.name}! Empezamos en el Km 0.`);
          } else {
            updateSchool(patch);
            showToast('Configuración y logo del colegio guardados.');
          }
        }}
        onStartDemo={(patch) => {
          completeOnboarding(patch, true);
          setConfettiKey((k) => k + 1);
          playChime('milestone', state.soundEnabled);
          showToast('¡Datos de ejemplo cargados! Ya habéis llegado a Cercedilla.');
        }}
      />

      {/* 2. Manage Classes & Student Roster SlideDrawer */}
      <ManageRosterModal
        isOpen={rosterModal.open}
        initialClassId={rosterModal.classId}
        classes={state.classes}
        students={state.students}
        onClose={() => setRosterModal({ open: false, classId: null })}
        onAddStudent={(name, classId, avatarId) => {
          addStudent(name, classId, avatarId);
          playChime('pop', state.soundEnabled);
          showToast(`Perfil de ${name} añadido.`);
        }}
        onAddStudentsBulk={(rawNames, classId) => {
          const count = addStudentsBulk(rawNames, classId);
          if (count > 0) {
            playChime('milestone', state.soundEnabled);
            showToast(`¡${count} perfiles creados con sus avatares!`);
          }
          return count;
        }}
        onAddClass={(name, color, icon) => {
          const created = addClass(name, color, icon);
          if (created) showToast(`Clase «${name}» creada.`);
          return created;
        }}
        onUpdateClass={(id, patch) => {
          updateClass(id, patch);
          showToast('Clase actualizada.');
        }}
        onDeleteClass={(id) => {
          deleteClass(id);
          showToast('Clase eliminada.');
        }}
        onDeleteStudent={(id) => {
          deleteStudent(id);
          showToast('Perfil eliminado de la clase.');
        }}
        onOpenStudentProfile={(student) => setProfileStudentId(student.id)}
      />

      {/* 3. Diario del Peregrino & JSON/CSV Backups SlideDrawer */}
      <HistoryDrawer
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        entries={state.entries}
        students={state.students}
        classes={state.classes}
        co2Factor={state.school.co2Factor}
        onDeleteEntry={(id) => {
          deleteEntry(id);
          showToast('Registro eliminado y progreso recalculado.');
        }}
        onExportCsv={handleExportCsv}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onRequestReset={() => setResetModalOpen(true)}
      />

      {/* 4. Award Kilometers Modal (supports 1 student, N multi-select, picker mode, or group) */}
      <StudentAwardModal
        isOpen={awardTarget.open}
        students={awardTarget.students}
        allStudents={state.students}
        classes={state.classes}
        defaultClassId={awardTarget.classId}
        pickerMode={awardTarget.pickerMode}
        co2Factor={state.school.co2Factor}
        onClose={() =>
          setAwardTarget({ open: false, students: [], classId: null, pickerMode: false })
        }
        onConfirm={handleConfirmAward}
      />

      {/* 5. Individual "Credencial del Peregrino" Modal */}
      <StudentProfileModal
        student={profileStudent}
        stats={profileStudent ? derived.studentStats[profileStudent.id] : null}
        classes={state.classes}
        co2Factor={state.school.co2Factor}
        onClose={() => setProfileStudentId(null)}
        onAward={(st) =>
          setAwardTarget({ open: true, students: [st], classId: st.classId, pickerMode: false })
        }
        onOpenDiploma={(st) => setDiplomaState({ open: true, studentId: st.id })}
        onUpdateStudent={(id, patch) => {
          updateStudent(id, patch);
          showToast('Credencial actualizada.');
        }}
        onDeleteStudent={(id) => {
          deleteStudent(id);
          showToast('Perfil eliminado de la clase.');
        }}
      />

      {/* 6. Educational Milestone Modal */}
      <MilestoneModal
        milestone={activeMilestone.milestone}
        isNewUnlock={activeMilestone.isNew}
        completedLapCount={activeMilestone.completedLapCount}
        onClose={() => setActiveMilestone({ milestone: null, isNew: false, completedLapCount: 0 })}
        onOpenDiploma={() => setDiplomaState({ open: true, studentId: null })}
      />

      {/* 7. Official Downloadable Diploma de Reconocimiento Modal */}
      <CompostelaModal
        isOpen={diplomaState.open}
        school={state.school}
        classes={state.classes}
        students={state.students}
        initialStudentId={diplomaState.studentId}
        onClose={() => setDiplomaState({ open: false, studentId: null })}
      />

      {/* 8. Safe Reset Confirmation Modal */}
      {resetModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-red-100 text-red-600 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h3 className="font-display text-2xl font-bold text-slate-900">¿Reiniciar los kilómetros?</h3>
            <p className="text-sm font-semibold text-slate-600">
              Se pondrán a cero los kilómetros y las vueltas, pero <strong>se conservarán el colegio, su escudo, las clases y todos los perfiles de alumnos</strong>. Puedes descargar una copia JSON antes.
            </p>
            <div className="flex justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 font-extrabold text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  resetProgress();
                  setResetModalOpen(false);
                  showToast('Kilómetros reiniciados al Km 0. ¡Buen Camino!');
                }}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm shadow cursor-pointer"
              >
                Sí, reiniciar km
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
