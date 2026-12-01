import React from 'react';
import { X, MapPin, Sparkles, Compass, Repeat } from 'lucide-react';
import { BIOMES } from '../data/milestones';

export default function MilestoneModal({
  milestone,
  isNewUnlock = false,
  completedLapCount = 0,
  onClose,
  onOpenDiploma,
}) {
  if (!milestone) return null;

  const biome = BIOMES[milestone.biome];
  const isSantiago = milestone.id === 'santiago';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border-2 border-amber-300 overflow-hidden my-auto">
        {/* Top Hero */}
        <div
          className="p-6 text-white relative text-center"
          style={{
            background: isSantiago
              ? 'linear-gradient(135deg, #163928 0%, #2E6B4E 55%, #B45309 100%)'
              : 'linear-gradient(135deg, var(--school-primary-dark), var(--school-primary-light))',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {isNewUnlock && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider mb-3 shadow">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isSantiago && completedLapCount > 0
                  ? `¡Vuelta ${completedLapCount} completada en Santiago!`
                  : '¡Nuevo hito desbloqueado!'}
              </span>
            </div>
          )}

          <div className="text-5xl mb-2">{milestone.icon}</div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
            {milestone.name}
          </h3>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs font-extrabold text-amber-200">
            <span className="px-2.5 py-0.5 rounded-full bg-white/15 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> Km {milestone.km} desde Madrid
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/15">{milestone.region}</span>
          </div>
        </div>

        {/* Educational Content */}
        <div className="p-6 space-y-4">
          <div className="text-center">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-extrabold">
              {milestone.highlight}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-1">
              📖 ¿Sabías que...? (Ficha educativa)
            </p>
            <p className="text-sm sm:text-base font-semibold text-slate-800 leading-relaxed">
              {milestone.funFact}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-1 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" /> Reto para la clase
            </p>
            <p className="text-sm font-bold text-emerald-950">{milestone.mission}</p>
          </div>

          {isSantiago && completedLapCount > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 flex items-start gap-3">
              <Repeat className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm font-bold text-amber-950">
                ¡El Camino continúa! Ya lleváis <strong>{completedLapCount}</strong>{' '}
                {completedLapCount === 1 ? 'vuelta completa' : 'vueltas completas'} y vuestro peregrino vuelve a salir desde la Puerta del Sol (Madrid) para la{' '}
                <strong>Vuelta {completedLapCount + 1}</strong> sin perder ni un solo kilómetro.
              </div>
            </div>
          )}

          {biome && (
            <p className="text-xs font-bold text-slate-400 text-center">
              Paisaje 3D: {biome.name} ({biome.rangeLabel})
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            {isSantiago && onOpenDiploma && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDiploma();
                }}
                className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow cursor-pointer"
              >
                🏆 Ver Compostela Escolar
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-white font-extrabold text-sm shadow cursor-pointer"
              style={{ backgroundColor: 'var(--school-primary)' }}
            >
              ¡Seguir caminando!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
