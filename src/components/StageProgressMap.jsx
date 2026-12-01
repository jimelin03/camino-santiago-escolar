import React from 'react';
import { Repeat, Sparkles, Lock, Target } from 'lucide-react';
import { MILESTONES, TOTAL_KM } from '../data/milestones';
import { formatNum } from '../utils/format';
import { WalkingPilgrimSvg, MilestoneSvgIcon } from './CaminoIcons';

export default function StageProgressMap({ journey, onSelectMilestone }) {
  return (
    <section className="bg-white/95 rounded-3xl p-4 sm:p-5 shadow-sm border border-stone-200/80 space-y-3">
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="px-3 py-1 rounded-full text-white text-xs font-extrabold flex items-center gap-1.5 shadow-xs"
            style={{ backgroundColor: 'var(--school-primary)' }}
          >
            <Repeat className="w-3.5 h-3.5 text-amber-300" />
            <span>Mapa de Etapas · Vuelta {journey.currentLap}</span>
          </span>
          {journey.completedLaps > 0 && (
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-black flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>
                {journey.completedLaps} {journey.completedLaps === 1 ? 'Camino completado' : 'Caminos completados'}
              </span>
            </span>
          )}
        </div>

        <div className="text-xs sm:text-sm font-extrabold text-slate-700 flex flex-wrap items-center gap-2">
          <span>
            {formatNum(journey.lapKm, 1)} / {TOTAL_KM} km
          </span>
          <span className="text-slate-300">·</span>
          <span className="text-emerald-700">
            {journey.nextMilestone
              ? `Faltan ${formatNum(journey.kmToNext, 1)} km para ${journey.nextMilestone.shortName}`
              : 'Meta de Santiago alcanzada'}
          </span>
        </div>
      </div>

      {/* Horizontal Scrollable Visual Village Trail with Animated Walking Pilgrim Character */}
      <div className="overflow-x-auto pb-2 pt-7 custom-scroll">
        <div className="relative min-w-[780px] px-5">
          {/* Background Trail Track */}
          <div className="absolute left-5 right-5 top-[22px] h-3 bg-stone-200/90 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${journey.progressPct}%`,
                background: 'linear-gradient(90deg, var(--school-primary-light) 0%, #F4B915 100%)',
              }}
            />
          </div>

          {/* Animated Illustrated Walking Pilgrim moving smoothly along the trail! */}
          <div
            className="absolute top-[-32px] -translate-x-1/2 z-20 transition-all duration-700 pointer-events-none"
            style={{ left: `calc(20px + (100% - 40px) * ${journey.progressRatio})` }}
          >
            <WalkingPilgrimSvg size={44} className="drop-shadow-md" />
          </div>

          {/* 13 Milestone Illustrated Stamps */}
          <div className="relative flex items-start justify-between">
            {MILESTONES.map((ms) => {
              const reachedThisLap = journey.lapKm >= ms.km || ms.km === 0;
              const unlocked = journey.completedLaps >= 1 || reachedThisLap;
              const isNext = journey.nextMilestone?.id === ms.id;

              return (
                <button
                  key={ms.id}
                  type="button"
                  onClick={() => unlocked && onSelectMilestone(ms)}
                  className={`group flex flex-col items-center w-14 text-center transition ${
                    unlocked ? 'cursor-pointer' : 'cursor-default opacity-65'
                  }`}
                  title={
                    unlocked
                      ? `${ms.name} (Km ${ms.km}) — Clic para abrir ficha educativa`
                      : `${ms.name} — Se desbloquea en el Km ${ms.km}`
                  }
                >
                  <div
                    className={`w-11 h-11 rounded-2xl border-2 flex items-center justify-center shadow-xs transition-transform ${
                      reachedThisLap
                        ? 'bg-amber-300/90 border-slate-900 scale-105 group-hover:scale-112'
                        : unlocked
                          ? 'bg-emerald-100 border-emerald-500 group-hover:scale-110'
                          : isNext
                            ? 'bg-white border-amber-400 ring-4 ring-amber-200/70'
                            : 'bg-stone-100 border-stone-300'
                    }`}
                  >
                    {unlocked ? (
                      <MilestoneSvgIcon milestoneId={ms.id} size={24} />
                    ) : isNext ? (
                      <Target className="w-5 h-5 text-amber-600" />
                    ) : (
                      <Lock className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                  <span
                    className={`mt-1.5 text-[10px] leading-tight font-extrabold line-clamp-2 ${
                      reachedThisLap
                        ? 'text-slate-900'
                        : isNext
                          ? 'text-amber-700'
                          : 'text-slate-500'
                    }`}
                  >
                    {ms.shortName.replace(' (Km 0)', '')}
                  </span>
                  <span className="text-[9px] font-bold text-slate-400">{ms.km} km</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
