import React, { useState, useEffect, useCallback } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Download,
  RotateCcw,
  Sparkles,
  School,
  Users,
  ArrowUpRight,
} from 'lucide-react';
import { useCaminoStore } from './hooks/useCaminoStore';
import { getThemeById } from './data/avatars';
import { playChime } from './utils/sound';
import { formatNum } from './utils/format';
import { exportBackupJson, exportEntriesCsv, parseImportedBackup } from './utils/export';
import { parseFamilySnapshotFromUrl } from './utils/familyShare';

import Header from './components/Header';
import StageShowcase from './components/StageShowcase';
import StageProgressMap from './components/StageProgressMap';
import TopHud from './components/TopHud';
import TeacherCo2Panel from './components/TeacherCo2Panel';
import TeacherAuthModal from './components/TeacherAuthModal';
import FamilyShareModal from './components/FamilyShareModal';
import CaminoJournalSection from './components/CaminoJournalSection';
import JournalPostModal from './components/JournalPostModal';
import JournalLightboxModal from './components/JournalLightboxModal';
import PilgrimCustomizerModal from './components/PilgrimCustomizerModal';
import ClassroomDojo from './components/ClassroomDojo';
import MobilityBreakdown from './components/MobilityBreakdown';
import ActivityTrendChart from './components/ActivityTrendChart';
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
    resetEverythingFresh,
    replaceState,
    addClass,
    updateClass,
    deleteClass,
    addStudent,
    addStudentsBulk,
    updateStudent,
    deleteStudent,
    addJournalPost,
    approveJournalPost,
    togglePinJournalPost,
    deleteJournalPost,
    reactToJournalPost,
    loadSampleJournalPosts,
  } = useCaminoStore();

  // Read-only Family Snapshot Mode (?familia=...) — never alters visitor localStorage!
  const [familySnapshot, setFamilySnapshot] = useState(() => parseFamilySnapshotFromUrl());
  const isFamilyMode = Boolean(familySnapshot);

  // Teacher Privacy Gate (defaults to locked Student View on every reload!)
  const [teacherUnlocked, setTeacherUnlocked] = useState(false);
  const [teacherAuthOpen, setTeacherAuthOpen] = useState(false);
  const [familyShareOpen, setFamilyShareOpen] = useState(false);
  const [revealCo2InPublic, setRevealCo2InPublic] = useState(false);

  const displaySchool = isFamilyMode ? familySnapshot.school : state.school;
  const displayDerived = isFamilyMode ? familySnapshot.derived : derived;
  const activeTeacher = !isFamilyMode && teacherUnlocked;

  // View, Projector Mode & Slide-Over Drawer State
  const [viewMode, setViewMode] = useState('3d');
  const [projectorMode, setProjectorMode] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [diplomaState, setDiplomaState] = useState({ open: false, studentId: null });
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [journalComposer, setJournalComposer] = useState({ open: false, studentId: null });
  const [pilgrimCustomizer, setPilgrimCustomizer] = useState({ open: false, studentId: null });
  const [selectedJournalProfile, setSelectedJournalProfile] = useState('all');
  const [journalLightbox, setJournalLightbox] = useState({ postIds: [], index: -1 });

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

  const activeTheme = getThemeById(displaySchool.themeId);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--school-primary', activeTheme.primary);
    root.style.setProperty('--school-primary-dark', activeTheme.dark);
    root.style.setProperty('--school-primary-light', activeTheme.light);
    root.style.setProperty('--school-primary-soft', activeTheme.soft);
  }, [activeTheme]);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setProjectorMode(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && projectorMode && !document.fullscreenElement) {
        setProjectorMode(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [projectorMode]);

  const handleToggleProjectorMode = useCallback(() => {
    setProjectorMode((prev) => {
      const next = !prev;
      try {
        if (next && document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else if (!next && document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      } catch {
        // Fallback to CSS projector layout
      }
      return next;
    });
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const handleLockTeacherMode = useCallback(() => {
    setTeacherUnlocked(false);
    setRevealCo2InPublic(false);
    setFamilyShareOpen(false);
    setSettingsOpen(false);
    setHistoryOpen(false);
    setDiplomaState({ open: false, studentId: null });
    setRosterModal({ open: false, classId: null });
    setProfileStudentId(null);
    setAwardTarget({ open: false, students: [], classId: null, pickerMode: false });
    setJournalComposer({ open: false, studentId: null });
    setResetModalOpen(false);
    showToast('Área Docente bloqueada. Vista Alumnado segura activada.');
  }, [showToast]);

  const handleExitFamilyMode = useCallback(() => {
    setFamilySnapshot(null);
    try {
      const cleanUrl = `${window.location.origin}${window.location.pathname}`;
      window.history.replaceState({}, '', cleanUrl);
    } catch {
      // Ignore history fallback
    }
  }, []);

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

      if (payload.studentIds.length > 0) {
        setRecentlyPoppedIds(payload.studentIds);
        setTimeout(() => setRecentlyPoppedIds([]), 700);
      }

      setLastAddedInfo({ km: entry.km, co2, who: whoLabel });
      setBoostSignal((n) => n + 1);

      setLastStepRange({
        fromLapKm: completedNewLap ? 0 : prevLapKm,
        toLapKm: nextLapKm,
      });
      if (viewMode === 'map' || viewMode === 'split') {
        setCinematicSignal((n) => n + 1);
      }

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
          `Vuelta ${completedLapsCount} completada en Santiago. Empezamos la Vuelta ${completedLapsCount + 1} desde Madrid.`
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
        showToast(`Hito desbloqueado: ${latest.shortName} (+${formatNum(entry.km, 1)} km)`);
      } else {
        playChime('step', state.soundEnabled);
        showToast(`+${formatNum(entry.km, 1)} km sumados al Camino por ${whoLabel}`);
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

  const handleExportJson = useCallback(async () => {
    try {
      await exportBackupJson(state);
      showToast('Copia de seguridad JSON descargada (escudo, clases, perfiles y fotos del diario).');
    } catch {
      showToast('No se pudo generar la copia de seguridad JSON.', 'error');
    }
  }, [state, showToast]);

  const handleImportJson = useCallback(
    async (rawText) => {
      try {
        const imported = await parseImportedBackup(rawText);
        replaceState(imported);
        showToast('Copia de seguridad importada correctamente.');
      } catch (err) {
        showToast(err.message || 'El archivo JSON no es válido.', 'error');
      }
    },
    [replaceState, showToast]
  );

  const handleJumpToJournal = useCallback(() => {
    const el = document.getElementById('diario-camino');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const approvedJournalCount = (state.journalPosts || []).filter((p) => p.approved !== false).length;
  const studentLookup = new Map(state.students.map((s) => [s.id, s]));
  const classLookup = new Map(state.classes.map((c) => [c.id, c]));
  const lightboxPosts = journalLightbox.postIds
    .map((id) => (state.journalPosts || []).find((p) => p.id === id))
    .filter(Boolean)
    .map((p) => {
      const liveStu = p.studentId ? studentLookup.get(p.studentId) : null;
      const liveCls = liveStu ? classLookup.get(liveStu.classId) : null;
      const displayAuthor = liveStu ? liveStu.name : p.authorLabel || 'Peregrinos del cole';
      const displayClass = liveCls ? liveCls.name : p.classNameLabel || '';
      const displayAvatar = liveStu ? liveStu.avatarId : p.avatarId || 'minty';
      const displayAvatarConfig = liveStu?.customAvatarConfig || null;
      const displayAvatarPhoto = liveStu?.customAvatarDataUrl || null;
      const profileKey = p.studentId ? `stu:${p.studentId}` : `grp:${displayAuthor.toLowerCase()}`;
      return {
        ...p,
        displayAuthor,
        displayClass,
        displayAvatar,
        displayAvatarConfig,
        displayAvatarPhoto,
        profileKey,
      };
    });

  const profileStudent = profileStudentId
    ? state.students.find((s) => s.id === profileStudentId) || null
    : null;

  const openMilestoneModal = useCallback(
    (ms) =>
      setActiveMilestone({
        milestone: ms,
        isNew: false,
        completedLapCount: displayDerived.journey.completedLaps,
      }),
    [displayDerived.journey.completedLaps]
  );

  return (
    <div className="min-h-screen flex flex-col">
      <ConfettiCanvas triggerKey={confettiKey} />

      {/* Top School Header (Student Safe View vs Family Read-Only vs Unlocked Teacher Toolbar) */}
      <Header
        school={displaySchool}
        journey={displayDerived.journey}
        entriesCount={state.entries.length}
        journalCount={approvedJournalCount}
        pendingJournalCount={0}
        soundEnabled={state.soundEnabled}
        projectorMode={projectorMode}
        teacherUnlocked={activeTeacher}
        isFamilyMode={isFamilyMode}
        onToggleSound={toggleSound}
        onToggleProjectorMode={handleToggleProjectorMode}
        onJumpToJournal={handleJumpToJournal}
        onOpenTeacherLogin={() => setTeacherAuthOpen(true)}
        onLockTeacherMode={handleLockTeacherMode}
        onOpenFamilyShare={() => setFamilyShareOpen(true)}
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

      {/* Read-Only Family Mode Banner */}
      {isFamilyMode && !projectorMode && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-extrabold text-amber-950">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </span>
              <span>
                Vista Familias (solo lectura) · Progreso real de <strong>{displaySchool.name}</strong> actualizado el {familySnapshot.updatedLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={handleExitFamilyMode}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-amber-100 border border-amber-300 text-amber-950 text-xs font-extrabold inline-flex items-center gap-1 transition cursor-pointer"
            >
              <span>Abrir mi propio colegio</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Whiteboard-First Main Content */}
      <main
        className={`${
          projectorMode ? 'max-w-[1600px]' : 'max-w-7xl'
        } w-full mx-auto px-3 sm:px-6 py-4 sm:py-5 flex-1 space-y-5`}
      >
        {/* 1. HERO PROTAGONIST STAGE: 3D Cartoon Pilgrim Couple & Interactive Map */}
        <StageShowcase
          viewMode={viewMode}
          onChangeViewMode={(nextMode) => {
            setViewMode(nextMode);
            if (nextMode === 'map') {
              setCinematicSignal((n) => n + 1);
            }
          }}
          journey={displayDerived.journey}
          themePrimary={activeTheme.primary}
          boostSignal={boostSignal}
          celebrateSignal={celebrateSignal}
          lastAddedInfo={activeTeacher ? lastAddedInfo : null}
          cinematicSignal={cinematicSignal}
          lastStepRange={lastStepRange}
          projectorMode={projectorMode}
          onTriggerMapTour={handleTriggerMapTour}
          onSelectMilestone={openMilestoneModal}
        />

        {/* 2. VISUAL HORIZONTAL "MAPA DE ETAPAS" WITH ANIMATED WALKING PILGRIM */}
        <StageProgressMap journey={displayDerived.journey} onSelectMilestone={openMilestoneModal} />

        {/* 3. HUD: Distance + Math Challenge ("Consumo medio: X gramos") or Teacher CO2 + Next Milestone */}
        <TopHud
          journey={displayDerived.journey}
          eco={displayDerived.eco}
          school={displaySchool}
          teacherUnlocked={activeTeacher}
          revealCo2InPublic={!isFamilyMode && revealCo2InPublic}
          onSelectMilestone={openMilestoneModal}
          onOpenTeacherLogin={isFamilyMode ? null : () => setTeacherAuthOpen(true)}
        />

        {/* 4. EXCLUSIVE TEACHER AREA: CO2 Saved + Proportionality & Conversion Factors + Private Student Profiles */}
        {!projectorMode && activeTeacher && (
          <>
            <TeacherCo2Panel
              totalKm={derived.totalKm}
              co2Factor={state.school.co2Factor}
              eco={derived.eco}
              revealCo2InPublic={revealCo2InPublic}
              onToggleRevealCo2={() => setRevealCo2InPublic((v) => !v)}
              onChangeGramsPerKm={(grams) => {
                updateSchool({ co2Factor: Math.round((grams / 1000) * 10000) / 10000 });
                showToast(`Consumo medio actualizado a ${grams} g de CO₂ / km.`);
              }}
              onLockTeacherMode={handleLockTeacherMode}
            />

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
              onQuickRollCallSubmit={handleConfirmAward}
              onOpenStudentProfile={(student) => setProfileStudentId(student.id)}
              onOpenManageRoster={(clsId) => setRosterModal({ open: true, classId: clsId })}
            />
          </>
        )}

        {/* 5. Instagram-Style Photo & Text "Diario del Camino" (Profiles read-only for students; teacher-only publishing!) */}
        {!projectorMode && !isFamilyMode && (
          <CaminoJournalSection
            posts={state.journalPosts || []}
            students={state.students}
            classes={state.classes}
            userReactions={state.journalUserReactions || {}}
            selectedProfileKey={selectedJournalProfile}
            onSelectProfile={setSelectedJournalProfile}
            teacherUnlocked={activeTeacher}
            onOpenComposer={(studentId = null) =>
              setJournalComposer({ open: true, studentId })
            }
            onOpenCustomizer={(studentId = null) =>
              setPilgrimCustomizer({ open: true, studentId })
            }
            onOpenLightbox={(orderedPosts, index) =>
              setJournalLightbox({
                postIds: orderedPosts.map((p) => p.id),
                index,
              })
            }
            onReact={(postId, key) => {
              reactToJournalPost(postId, key);
              playChime('pop', state.soundEnabled);
            }}
            onTogglePin={(postId) => {
              togglePinJournalPost(postId);
              showToast('Publicación destacada actualizada.');
            }}
            onDelete={(postId) => {
              deleteJournalPost(postId);
              showToast('Publicación eliminada del Diario.');
            }}
            onLoadSamplePosts={() => {
              loadSampleJournalPosts();
              playChime('pop', state.soundEnabled);
              showToast('3 publicaciones de ejemplo cargadas en los perfiles del Diario.');
            }}
          />
        )}

        {/* 6. Collective Analytics (14-day school evolution + transport) */}
        {!projectorMode && (
          <>
            <ActivityTrendChart
              dailySeries={displayDerived.dailySeries}
              streakDays={displayDerived.streakDays}
              last14DaysKm={displayDerived.last14DaysKm}
              activeDaysCount={displayDerived.activeDaysCount}
            />

            <MobilityBreakdown
              totalKm={displayDerived.totalKm}
              byTransport={displayDerived.byTransport}
              byScope={displayDerived.byScope}
              classes={state.classes}
              classStats={displayDerived.classStats}
              cooperativeOnlyDisplay={displaySchool.cooperativeOnlyDisplay}
              teacherUnlocked={activeTeacher}
              onOpenTeacherLogin={isFamilyMode ? null : () => setTeacherAuthOpen(true)}
            />
          </>
        )}
      </main>

      {!projectorMode && (
        <footer className="py-5 px-4 text-center text-xs font-bold text-slate-400">
          El Camino de Santiago Escolar · Ruta fija Puerta del Sol (Madrid, Km 0) → Santiago de Compostela (680 km · Vueltas infinitas) · 100 % libre y sin servidores externos
        </footer>
      )}

      {/* Toast Stack */}
      <div className="fixed bottom-5 right-5 z-[1100] flex flex-col gap-2 pointer-events-none max-w-sm">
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

      {/* INSTAGRAM-STYLE PHOTO JOURNAL LIGHTBOX & STUDENT PILGRIM CUSTOMIZER */}
      {!isFamilyMode && (
        <>
          <JournalLightboxModal
            posts={lightboxPosts}
            activeIndex={journalLightbox.index}
            userReactions={state.journalUserReactions || {}}
            teacherUnlocked={activeTeacher}
            onNavigate={(nextIdx) =>
              setJournalLightbox((prev) => ({ ...prev, index: nextIdx }))
            }
            onSelectProfile={setSelectedJournalProfile}
            onReact={(postId, key) => {
              reactToJournalPost(postId, key);
              playChime('pop', state.soundEnabled);
            }}
            onTogglePin={(postId) => {
              togglePinJournalPost(postId);
              showToast('Publicación destacada actualizada.');
            }}
            onDelete={(postId) => {
              deleteJournalPost(postId);
              showToast('Publicación eliminada del Diario.');
            }}
            onClose={() => setJournalLightbox({ postIds: [], index: -1 })}
          />

          <PilgrimCustomizerModal
            isOpen={pilgrimCustomizer.open}
            students={state.students}
            classes={state.classes}
            initialStudentId={pilgrimCustomizer.studentId}
            onSaveAvatar={(studentId, avatarPatch) => {
              updateStudent(studentId, avatarPatch);
              const target = state.students.find((s) => s.id === studentId);
              playChime('milestone', state.soundEnabled);
              showToast(
                `¡Peregrino de ${target?.name || 'alumno'} personalizado con éxito!`
              );
            }}
            onClose={() => setPilgrimCustomizer({ open: false, studentId: null })}
          />
        </>
      )}

      {/* TEACHER PASSWORD MODAL (Default PIN: 12345) */}
      <TeacherAuthModal
        isOpen={teacherAuthOpen}
        expectedPin={state.school.teacherPin || '12345'}
        onClose={() => setTeacherAuthOpen(false)}
        onUnlock={() => {
          setTeacherUnlocked(true);
          playChime('pop', state.soundEnabled);
          showToast('Área Docente desbloqueada. Recuerda pulsar «Bloquear» al volver a la vista de alumnos.');
        }}
      />

      {/* First-time Welcome Wizard OR School Settings (skipped during ?familia= read-only visit!) */}
      <SchoolSetupModal
        isOpen={!isFamilyMode && (!state.onboarded || (activeTeacher && settingsOpen))}
        isWelcome={!isFamilyMode && !state.onboarded}
        school={state.school}
        onClose={() => setSettingsOpen(false)}
        onSave={(patch) => {
          if (!state.onboarded) {
            completeOnboarding(patch, false);
            showToast(`Bienvenidos, ${patch.name}. Accede al Área Docente para crear tus clases.`);
          } else {
            updateSchool(patch);
            showToast('Configuración del colegio guardada.');
          }
        }}
        onStartDemo={(patch) => {
          completeOnboarding(patch, true);
          setConfettiKey((k) => k + 1);
          playChime('milestone', state.soundEnabled);
          showToast('Datos de ejemplo cargados. Ya habéis llegado a Cercedilla.');
        }}
        onRequestNewYearReset={() => setResetModalOpen(true)}
      />

      {/* TEACHER-ONLY DRAWERS & MODALS */}
      {activeTeacher && (
        <>
          <JournalPostModal
            isOpen={journalComposer.open}
            classes={state.classes}
            students={state.students}
            initialStudentId={journalComposer.studentId}
            journey={derived.journey}
            onSubmit={async (payload) => {
              await addJournalPost(payload);
              playChime('milestone', state.soundEnabled);
              showToast(`Publicación añadida al perfil de ${payload.authorLabel}.`);
            }}
            onClose={() => setJournalComposer({ open: false, studentId: null })}
          />

          <FamilyShareModal
            isOpen={familyShareOpen}
            school={state.school}
            derived={derived}
            themePrimary={activeTheme.primary}
            onClose={() => setFamilyShareOpen(false)}
          />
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
                showToast(`${count} perfiles creados con sus avatares.`);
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
            onPublishJournal={(st) => setJournalComposer({ open: true, studentId: st.id })}
            onCustomizePilgrim={(st) => setPilgrimCustomizer({ open: true, studentId: st.id })}
            onUpdateStudent={(id, patch) => {
              updateStudent(id, patch);
              showToast('Credencial actualizada.');
            }}
            onDeleteStudent={(id) => {
              deleteStudent(id);
              showToast('Perfil eliminado de la clase.');
            }}
          />

          <CompostelaModal
            isOpen={diplomaState.open}
            school={state.school}
            classes={state.classes}
            students={state.students}
            studentStats={derived.studentStats}
            initialStudentId={diplomaState.studentId}
            onClose={() => setDiplomaState({ open: false, studentId: null })}
          />
        </>
      )}

      {/* Educational Milestone Modal (safe & educational for students & families; diploma button only if activeTeacher!) */}
      <MilestoneModal
        milestone={activeMilestone.milestone}
        isNewUnlock={activeMilestone.isNew}
        completedLapCount={activeMilestone.completedLapCount}
        onClose={() => setActiveMilestone({ milestone: null, isNew: false, completedLapCount: 0 })}
        onOpenDiploma={activeTeacher ? () => setDiplomaState({ open: true, studentId: null }) : null}
      />

      {/* Dual Reset Modal (teacher only) */}
      {activeTeacher && resetModalOpen && (
        <div className="fixed inset-0 z-[1000] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-5 my-auto">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-slate-900">
                  Empezar de cero / Nuevo curso
                </h3>
                <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-0.5">
                  Te recomendamos descargar una copia JSON antes para conservar el recuerdo de este curso.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportJson}
              className="w-full py-2.5 px-4 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Download className="w-4 h-4 text-sky-600" />
              <span>Descargar copia de seguridad JSON antes de borrar</span>
            </button>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl border-2 border-stone-200 bg-[#FAF7F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                    <RotateCcw className="w-4 h-4 text-amber-600" />
                    <span>1. Reiniciar solo los kilómetros y vueltas</span>
                  </p>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">
                    Vuelve al Km 0 en Madrid conservando tu colegio, escudo, clases y alumnos actuales.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetProgress();
                    setResetModalOpen(false);
                    showToast('Kilómetros reiniciados al Km 0. ¡Buen Camino!');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shrink-0 cursor-pointer transition"
                >
                  Solo kilómetros
                </button>
              </div>

              <div className="p-4 rounded-2xl border-2 border-red-200 bg-red-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-extrabold text-sm text-red-900 flex items-center gap-1.5">
                    <School className="w-4 h-4 text-red-600" />
                    <span>2. Nuevo curso escolar u otro centro (todo desde cero)</span>
                  </p>
                  <p className="text-xs font-semibold text-red-800/80 mt-0.5">
                    Borra kilómetros, alumnos, clases, nombre y escudo del colegio para empezar limpio en otro año o centro.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetEverythingFresh();
                    setTeacherUnlocked(false);
                    setResetModalOpen(false);
                    showToast('Aplicación reiniciada por completo para un nuevo curso o centro.');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-xs shrink-0 cursor-pointer shadow-xs transition flex items-center justify-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Empezar de cero</span>
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 font-extrabold text-sm cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
