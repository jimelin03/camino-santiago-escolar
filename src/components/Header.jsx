import React from 'react';
import {
  Award,
  Settings,
  Volume2,
  VolumeX,
  Repeat,
  Users,
  BookOpen,
  Footprints,
} from 'lucide-react';

export default function Header({
  school,
  journey,
  entriesCount,
  soundEnabled,
  onToggleSound,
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* School Brand with Custom Uploaded Logo */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenSettingsDrawer}
            title="Cambiar logo o datos del colegio"
            className="w-12 h-12 sm:w-13 sm:h-13 rounded-2xl bg-amber-400/95 p-1 flex items-center justify-center shadow-md shrink-0 border-2 border-amber-200/80 overflow-hidden hover:scale-105 transition cursor-pointer"
          >
            {school.logoDataUrl ? (
              <img
                src={school.logoDataUrl}
                alt={`Escudo de ${school.name}`}
                className="w-full h-full object-contain rounded-xl bg-white/95 p-0.5"
              />
            ) : (
              <span className="text-2xl sm:text-3xl leading-none" role="img" aria-label="Concha del Camino">
                🐚
              </span>
            )}
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-lg sm:text-2xl font-bold tracking-tight leading-tight truncate">
                El Camino de Santiago Escolar
              </h1>
              <span className="hidden lg:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-amber-200 text-xs font-extrabold">
                Madrid Km 0 → Santiago (680 km)
              </span>
            </div>
            <p className="text-xs sm:text-sm text-white/85 font-semibold truncate">
              {school.name}
              {school.city ? ` · ${school.city}` : ''}
              <span className="hidden sm:inline text-white/65"> · Vuelta {journey.currentLap}</span>
              {journey.completedLaps > 0 && (
                <span className="ml-1.5 inline-flex items-center gap-1 text-amber-300 font-extrabold">
                  · 🏆 {journey.completedLaps}{' '}
                  {journey.completedLaps === 1 ? 'Camino' : 'Caminos'}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Clean Classroom Controls */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Highlighted Main CTA: + Registrar pasos */}
          <button
            type="button"
            onClick={onOpenQuickRegister}
            className="px-3.5 sm:px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow-md flex items-center gap-1.5 transition cursor-pointer active:scale-95"
          >
            <Footprints className="w-4 h-4" />
            <span>+ Registrar pasos</span>
          </button>

          {/* Laps badge on mobile/tablet */}
          <div className="hidden xl:inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-extrabold">
            <Repeat className="w-3.5 h-3.5 text-amber-300" />
            <span>Vuelta {journey.currentLap}</span>
          </div>

          {/* Drawer Trigger: Clases y Alumnos */}
          <button
            type="button"
            onClick={onOpenRosterDrawer}
            className="px-3 py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white font-extrabold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer"
            title="Gestionar clases y pegar listas de alumnos"
          >
            <Users className="w-4 h-4 text-amber-200" />
            <span className="hidden md:inline">Clases</span>
          </button>

          {/* Drawer Trigger: Diario & Backups */}
          <button
            type="button"
            onClick={onOpenHistoryDrawer}
            className="px-3 py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white font-extrabold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer"
            title="Diario del Peregrino y copias de seguridad JSON/CSV"
          >
            <BookOpen className="w-4 h-4 text-emerald-200" />
            <span className="hidden md:inline">Diario</span>
            {entriesCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-white/20 text-[10px] font-black">
                {entriesCount}
              </span>
            )}
          </button>

          {/* Printable Diploma */}
          <button
            type="button"
            onClick={onOpenDiploma}
            className="p-2 sm:px-3 sm:py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white font-extrabold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer"
            title="Imprimir Compostela Escolar / Resumen del centro"
          >
            <Award className="w-4 h-4 text-amber-300" />
            <span className="hidden lg:inline">Diploma</span>
          </button>

          {/* Sound Toggle */}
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

          {/* Drawer Trigger: School Settings & Logo */}
          <button
            type="button"
            onClick={onOpenSettingsDrawer}
            className="p-2 sm:px-3 sm:py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white font-extrabold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer"
            title="Configuración del colegio y logo personalizado"
          >
            <Settings className="w-4 h-4" />
            <span className="hidden xl:inline">Colegio</span>
          </button>
        </div>
      </div>
    </header>
  );
}
