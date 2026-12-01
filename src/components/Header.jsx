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
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { ScallopShellSvg } from './CaminoIcons';

export default function Header({
  school,
  journey,
  entriesCount,
  soundEnabled,
  projectorMode,
  onToggleSound,
  onToggleProjectorMode,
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
              onClick={onOpenSettingsDrawer}
              title="Cambiar logo o datos del colegio"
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
                <span className="hidden 2xl:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-amber-200 text-xs font-extrabold shrink-0">
                  Madrid Km 0 → Santiago (680 km)
                </span>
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

        {/* Clean Single-Row Mobile & Desktop Controls (zero awkward second-row wrap!) */}
        <div className="flex items-center justify-between sm:justify-end gap-1.5 overflow-x-auto pb-0.5 sm:pb-0 custom-scroll">
          {/* Highlighted Main CTA: + Registrar pasos */}
          <button
            type="button"
            onClick={onOpenQuickRegister}
            className="shrink-0 px-3 sm:px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow-md flex items-center gap-1.5 transition cursor-pointer active:scale-95"
          >
            <Footprints className="w-4 h-4 shrink-0" />
            <span>+ Registrar pasos</span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Projector / Whiteboard Fullscreen Toggle */}
            <button
              type="button"
              onClick={onToggleProjectorMode}
              className={`p-2 sm:px-3 sm:py-2 rounded-xl font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer ${
                projectorMode
                  ? 'bg-emerald-400 text-slate-950 shadow'
                  : 'bg-white/12 hover:bg-white/22 text-white'
              }`}
              title={projectorMode ? 'Salir del Modo Pizarra' : 'Modo Pizarra Digital (Pantalla limpia)'}
            >
              {projectorMode ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4 text-sky-200" />
              )}
              <span className="hidden xl:inline">{projectorMode ? 'Salir pizarra' : 'Pizarra'}</span>
            </button>

            {/* Drawer Trigger: Clases y Alumnos */}
            {!projectorMode && (
              <button
                type="button"
                onClick={onOpenRosterDrawer}
                className="p-2 sm:px-3 sm:py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer"
                title="Gestionar clases y pegar listas de alumnos"
              >
                <Users className="w-4 h-4 text-amber-200" />
                <span className="hidden md:inline">Clases</span>
              </button>
            )}

            {/* Drawer Trigger: Diario & Backups */}
            {!projectorMode && (
              <button
                type="button"
                onClick={onOpenHistoryDrawer}
                className="p-2 sm:px-3 sm:py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer"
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
            )}

            {/* Official Downloadable Diploma */}
            <button
              type="button"
              onClick={onOpenDiploma}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer"
              title="Descargar o imprimir Diploma oficial"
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

            {/* School Settings & New Year Reset */}
            <button
              type="button"
              onClick={onOpenSettingsDrawer}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer"
              title="Configuración del colegio, escudo y nuevo curso"
              aria-label="Configuración del colegio"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden xl:inline">Colegio</span>
            </button>

            {/* Laps badge on very wide whiteboards */}
            <div className="hidden 2xl:inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-extrabold">
              <Repeat className="w-3.5 h-3.5 text-amber-300" />
              <span>Vuelta {journey.currentLap}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
