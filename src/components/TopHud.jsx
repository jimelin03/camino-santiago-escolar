import React from 'react';
import { Footprints, Leaf, Flag, Repeat, Calendar, Award, ArrowRight } from 'lucide-react';
import { TOTAL_KM } from '../data/milestones';
import { formatNum } from '../utils/format';
import AnimatedNumber from './AnimatedNumber';
import { EcoSvg, MilestoneSvgIcon } from './CaminoIcons';

export default function TopHud({ journey, eco, school, onSelectMilestone }) {
  const daysLeft = school.targetDate
    ? Math.ceil((new Date(school.targetDate + 'T23:59:59') - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* 1. Distance & Laps Card (4 cols) */}
      <div className="lg:col-span-4 bg-white/95 rounded-3xl p-5 shadow-sm border border-stone-200/80 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p
                className="text-xs font-extrabold uppercase tracking-wider"
                style={{ color: 'var(--school-primary)' }}
              >
                Distancia total acumulada
              </p>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-black">
                <Repeat className="w-3 h-3" />
                Vuelta {journey.currentLap}
              </span>
            </div>

            <div className="mt-1.5 flex items-baseline gap-1.5 flex-wrap">
              <AnimatedNumber
                value={journey.totalKm}
                decimals={1}
                className="font-display text-4xl sm:text-5xl font-bold text-slate-900 leading-none"
              />
              <span className="text-lg font-extrabold text-slate-400">km</span>
            </div>
          </div>

          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-inner"
            style={{ backgroundColor: 'var(--school-primary-soft)', color: 'var(--school-primary)' }}
          >
            <Footprints className="w-6 h-6" />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-extrabold">
          <span className="text-slate-500">
            En esta vuelta: <strong className="text-slate-800">{formatNum(journey.lapKm, 1)} / {TOTAL_KM} km</strong>
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 inline-flex items-center gap-1">
            {journey.completedLaps > 0 ? (
              <>
                <Award className="w-3.5 h-3.5 text-amber-600" />
                <span>
                  {journey.completedLaps} {journey.completedLaps === 1 ? 'vuelta' : 'vueltas'}
                </span>
              </>
            ) : (
              <span>{formatNum(journey.progressPct, 0)}%</span>
            )}
          </span>
        </div>
      </div>

      {/* 2. CO2 Saved + Animated Kid-Friendly Vector Equivalencies (5 cols) */}
      <div className="lg:col-span-5 bg-white/95 rounded-3xl p-5 shadow-sm border border-stone-200/80 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">
              CO₂ ahorrado al planeta
            </p>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <AnimatedNumber
                value={eco.co2Kg}
                decimals={1}
                className="font-display text-4xl sm:text-5xl font-bold text-emerald-700 leading-none"
              />
              <span className="text-base sm:text-lg font-extrabold text-emerald-600">kg CO₂</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Leaf className="w-6 h-6" />
          </div>
        </div>

        <div className="mt-3.5 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-emerald-50/90 border border-emerald-100 p-2.5 text-center flex flex-col items-center">
            <EcoSvg type="tree" size={26} />
            <div className="font-display font-bold text-base text-emerald-950 mt-1">
              <AnimatedNumber value={eco.trees} decimals={1} />
            </div>
            <div className="text-[10px] font-extrabold text-emerald-700 leading-tight">
              árboles / año
            </div>
          </div>
          <div className="rounded-2xl bg-amber-50/90 border border-amber-100 p-2.5 text-center flex flex-col items-center">
            <EcoSvg type="car" size={26} />
            <div className="font-display font-bold text-base text-amber-950 mt-1">
              <AnimatedNumber value={eco.carTrips} decimals={0} />
            </div>
            <div className="text-[10px] font-extrabold text-amber-800 leading-tight">
              viajes evitados
            </div>
          </div>
          <div className="rounded-2xl bg-sky-50/90 border border-sky-100 p-2.5 text-center flex flex-col items-center">
            <EcoSvg type="balloon" size={26} />
            <div className="font-display font-bold text-base text-sky-950 mt-1">
              <AnimatedNumber value={eco.giantBalloons} decimals={0} />
            </div>
            <div className="text-[10px] font-extrabold text-sky-800 leading-tight">
              globos de CO₂
            </div>
          </div>
        </div>
      </div>

      {/* 3. Current Stage & Next Town Card (3 cols) */}
      <div
        className="lg:col-span-3 rounded-3xl p-5 shadow-sm text-white flex flex-col justify-between"
        style={{
          background:
            'linear-gradient(145deg, var(--school-primary) 0%, var(--school-primary-dark) 100%)',
        }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
              Último hito alcanzado
            </p>
            <button
              type="button"
              onClick={() => onSelectMilestone(journey.currentMilestone)}
              className="mt-1.5 text-left group cursor-pointer"
            >
              <div className="font-display text-2xl font-bold leading-tight group-hover:text-amber-300 transition flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-white/95 flex items-center justify-center shrink-0">
                  <MilestoneSvgIcon milestoneId={journey.currentMilestone.id} size={22} />
                </span>
                <span className="truncate">{journey.currentMilestone.shortName}</span>
              </div>
              <p className="text-xs text-white/80 font-bold mt-1 inline-flex items-center gap-1 underline decoration-amber-300/70">
                <span>Abrir ficha educativa</span>
                <ArrowRight className="w-3 h-3" />
              </p>
            </button>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-white/15 text-amber-300 flex items-center justify-center shrink-0">
            <Flag className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-white/15 space-y-1.5">
          {journey.nextMilestone && (
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold gap-2">
              <span className="text-white/80">Siguiente:</span>
              <span className="text-amber-300 font-extrabold inline-flex items-center gap-1.5 truncate">
                <span className="w-5 h-5 rounded-md bg-white/95 inline-flex items-center justify-center shrink-0">
                  <MilestoneSvgIcon milestoneId={journey.nextMilestone.id} size={14} />
                </span>
                <span className="truncate">{journey.nextMilestone.shortName}</span>
              </span>
            </div>
          )}
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-white/75">Quedan:</span>
            <span className="px-2.5 py-0.5 rounded-lg bg-white/15 text-white font-extrabold">
              <AnimatedNumber value={journey.kmToNext} decimals={1} /> km
            </span>
          </div>
          {daysLeft !== null && daysLeft >= 0 && (
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-white/75 pt-0.5">
              <Calendar className="w-3.5 h-3.5 text-amber-300" />
              <span>Objetivo: {daysLeft === 0 ? 'Hoy' : `${daysLeft} días`}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
