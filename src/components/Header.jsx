import React from 'react';
import {
  Award,
  Settings,
  Volume2,
  VolumeX,
  Users,
  BookOpen,
  Footprints,
  Maximize2,
  Minimize2,
  Lock,
  LockOpen,
  QrCode,
  Camera,
} from 'lucide-react';
import { ScallopShellSvg } from './CaminoIcons';

export default function Header({
  school,
  journey,
  entriesCount,
  journalCount = 0,
  pendingJournalCount = 0,
  soundEnabled,
  projectorMode,
  teacherUnlocked,
  isFamilyMode = false,
  onToggleSound,
  onToggleProjectorMode,
  onJumpToJournal,
  onOpenTeacherLogin,
  onLockTeacherMode,
  onOpenFamilyShare,
  onOpenQuickRegister,
  onOpenRosterDrawer,
  onOpenHistoryDrawer,
  onOpenSettingsDrawer,
  onOpenDiploma,
}) {
  return (
    <header
      className="text-white shadow-lg sticky top-0 z-30 transition-colors duration-300"
      style={{ backgroundColor: 'var(--school-primary-dark)' }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
        {/* School Brand with Custom Uploaded Logo or Crisp SVG Scallop */}
        <div className="flex items-center justify-between gap-2.5 min-w-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={teacherUnlocked ? onOpenSettingsDrawer : onOpenTeacherLogin}
              title={
                teacherUnlocked
                  ? 'Cambiar logo o datos del colegio'
                  : 'Acceso exclusivo para docentes'
              }
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-amber-400/95 p-1 flex items-center justify-center shadow-md shrink-0 border-2 border-amber-200/80 overflow-hidden hover:scale-105 transition cursor-pointer"
            >
              {school.logoDataUrl ? (
                <img
                  src={school.logoDataUrl}
                  alt={`Escudo de ${school.name}`}
                  className="w-full h-full object-contain rounded-xl bg-white/95 p-0.5"
                />
              ) : (
                <ScallopShellSvg size={28} color="#FFFDF5" stroke="#2B1D12" />
              )}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-base sm:text-xl lg:text-2xl font-bold tracking-tight leading-tight truncate">
                  El Camino de Santiago Escolar
                </h1>
                {teacherUnlocked && (
                  <span className="hidden lg:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 text-[11px] font-extrabold shrink-0">
                    <LockOpen className="w-3 h-3" />
                    <span>Área Docente</span>
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-white/85 font-semibold truncate flex items-center gap-1.5">
                <span className="truncate">
                  {school.name || 'Nuestro Centro Escolar'}
                  {school.city ? ` · ${school.city}` : ''}
                </span>
                <span className="text-white/65 shrink-0">· Vuelta {journey.currentLap}</span>
                {journey.completedLaps > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-amber-300 font-extrabold shrink-0">
                    <Award className="w-3.5 h-3.5" />
                    <span>{journey.completedLaps}</span>
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Role-Based Controls: Clean Student View vs Full Teacher Toolbar */}
        <div className="flex items-center justify-between sm:justify-end gap-1.5 overflow-x-auto pb-0.5 sm:pb-0 custom-scroll">
          {teacherUnlocked ? (
            <>
              {/* Teacher Main CTA: + Registrar pasos */}
              <button
                type="button"
                onClick={onOpenQuickRegister}
                className="shrink-0 px-3 sm:px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow-md flex items-center gap-1.5 transition cursor-pointer active:scale-95"
              >
                <Footprints className="w-4 h-4 shrink-0" />
                <span>+ Registrar pasos</span>
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onToggleProjectorMode}
                  className={`p-2 sm:px-2.5 sm:py-2 rounded-xl font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer ${
                    projectorMode
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'bg-white/12 hover:bg-white/22 text-white'
                  }`}
                  title={projectorMode ? 'Salir del Modo Pizarra' : 'Modo Pizarra Digital'}
                >
                  {projectorMode ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4 text-sky-200" />
                  )}
                  <span className="hidden xl:inline">{projectorMode ? 'Salir' : 'Pizarra'}</span>
                </button>

                {!projectorMode && (
                  <>
                    <button
                      type="button"
                      onClick={onOpenRosterDrawer}
                      className="p-2 sm:px-2.5 sm:py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer"
                      title="Gestionar clases y pegar listas de alumnos"
                    >
                      <Users className="w-4 h-4 text-amber-200" />
                      <span className="hidden md:inline">Clases</span>
                    </button>

                    <button
                      type="button"
                      onClick={onJumpToJournal}
                      className="p-2 sm:px-2.5 sm:py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer"
                      title="Ir al Diario fotográfico del Camino"
                    >
                      <Camera className="w-4 h-4 text-amber-300" />
                      <span className="hidden xl:inline">Diario</span>
                      {pendingJournalCount > 0 ? (
                        <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                          {pendingJournalCount}
                        </span>
                      ) : journalCount > 0 ? (
                        <span className="px-1.5 py-0.5 rounded-full bg-white/20 text-[10px] font-black">
                          {journalCount}
                        </span>
                      ) : null}
                    </button>

                    <button
                      type="button"
                      onClick={onOpenHistoryDrawer}
                      className="p-2 sm:px-2.5 sm:py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer"
                      title="Registro de kilómetros y copias de seguridad JSON/CSV"
                    >
                      <BookOpen className="w-4 h-4 text-emerald-200" />
                      <span className="hidden md:inline">Registro</span>
                      {entriesCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-white/20 text-[10px] font-black">
                          {entriesCount}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={onOpenDiploma}
                      className="p-2 sm:px-2.5 sm:py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer"
                      title="Descargar o imprimir Diploma oficial"
                    >
                      <Award className="w-4 h-4 text-amber-300" />
                      <span className="hidden lg:inline">Diploma</span>
                    </button>

                    <button
                      type="button"
                      onClick={onOpenFamilyShare}
                      className="p-2 sm:px-2.5 sm:py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer"
                      title="Compartir enlace y código QR de Vista Familias (solo lectura)"
                    >
                      <QrCode className="w-4 h-4 text-sky-300" />
                      <span className="hidden xl:inline">Familias QR</span>
                    </button>

                    <button
                      type="button"
                      onClick={onOpenSettingsDrawer}
                      className="p-2 sm:px-2.5 sm:py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer"
                      title="Configuración del colegio, escudo, contraseña y nuevo curso"
                      aria-label="Configuración del colegio"
                    >
                      <Settings className="w-4 h-4" />
                      <span className="hidden xl:inline">Colegio</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={onToggleSound}
                  className="p-2 rounded-xl bg-white/12 hover:bg-white/22 text-white transition cursor-pointer"
                  title={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
                  aria-label={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
                >
                  {soundEnabled ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-rose-300" />
                  )}
                </button>

                {/* Lock back to private Student View */}
                <button
                  type="button"
                  onClick={onLockTeacherMode}
                  className="px-2.5 sm:px-3 py-2 rounded-xl bg-rose-500/90 hover:bg-rose-500 text-white font-extrabold text-xs flex items-center gap-1.5 shadow transition cursor-pointer"
                  title="Bloquear Área Docente y volver a la Vista Alumnado"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Bloquear</span>
                </button>
              </div>
            </>
          ) : (
            /* Clean Student / Public View Controls (NO private data or editing tools exposed!) */
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 w-full sm:w-auto justify-end">
              {!isFamilyMode && !projectorMode && (
                <button
                  type="button"
                  onClick={onJumpToJournal}
                  className="px-2.5 sm:px-3 py-2 rounded-xl bg-white/14 hover:bg-white/24 text-white font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer"
                  title="Abrir Diario fotográfico del Camino"
                >
                  <Camera className="w-4 h-4 text-amber-300" />
                  <span>Diario</span>
                  {journalCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-white/20 text-[10px] font-black">
                      {journalCount}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={onToggleProjectorMode}
                className={`p-2 sm:px-3 sm:py-2 rounded-xl font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer ${
                  projectorMode
                    ? 'bg-emerald-400 text-slate-950 shadow'
                    : 'bg-white/12 hover:bg-white/22 text-white'
                }`}
                title={projectorMode ? 'Salir del Modo Pizarra' : 'Modo Pizarra Digital'}
              >
                {projectorMode ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4 text-sky-200" />
                )}
                <span className="hidden sm:inline">{projectorMode ? 'Salir pizarra' : 'Pizarra'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleSound}
                className="p-2 rounded-xl bg-white/12 hover:bg-white/22 text-white transition cursor-pointer"
                title={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
                aria-label={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4 text-rose-300" />
                )}
              </button>

              {!isFamilyMode && (
                <button
                  type="button"
                  onClick={onOpenTeacherLogin}
                  className="px-3.5 sm:px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow-md flex items-center gap-1.5 transition cursor-pointer active:scale-95"
                >
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>Área Docente</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
