import React, { useState } from 'react';
import {
  Leaf,
  Calculator,
  LockOpen,
  Eye,
  EyeOff,
  SlidersHorizontal,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';
import { formatNum } from '../utils/format';
import AnimatedNumber from './AnimatedNumber';
import { EcoSvg } from './CaminoIcons';

const PRESET_GRAMS = [95, 120, 140, 165];

/**
 * Exclusive Teacher Panel:
 * - Displays total CO2 saved (in grams & kg) + kid-friendly eco equivalencies
 * - Lets teacher configure "Consumo medio por kilómetro (g CO2/km)" dynamically
 * - Provides live step-by-step Rule of Three & Conversion Factor worked solutions
 *   using the school's REAL km (or a quick practice km value for whiteboard demonstrations!)
 */
export default function TeacherCo2Panel({
  totalKm,
  co2Factor,
  eco,
  revealCo2InPublic,
  onToggleRevealCo2,
  onChangeGramsPerKm,
  onLockTeacherMode,
}) {
  const gramsPerKm = Math.round((Number(co2Factor) || 0.12) * 1000);
  const [practiceKm, setPracticeKm] = useState('');

  const activeKm =
    practiceKm !== '' && Number.isFinite(parseFloat(practiceKm.replace(',', '.')))
      ? Math.max(0, parseFloat(practiceKm.replace(',', '.')))
      : totalKm;

  const totalGramsSaved = Math.round(totalKm * gramsPerKm);
  const activeGrams = Math.round(activeKm * gramsPerKm);
  const activeKg = activeGrams / 1000;

  return (
    <section className="bg-white rounded-3xl shadow-md border-2 border-emerald-500/40 overflow-hidden">
      {/* Teacher Exclusive Banner */}
      <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1">
                <LockOpen className="w-3 h-3" />
                <span>Exclusivo Docentes</span>
              </span>
              <h2 className="font-display text-lg sm:text-xl font-bold leading-tight">
                CO₂ Salvado · Solucionario de Reglas de Tres y Factores de Conversión
              </h2>
            </div>
            <p className="text-xs text-emerald-100/85 font-semibold mt-0.5">
              Los alumnos solo ven el consumo medio ({gramsPerKm} g/km) y deben calcular el ahorro por sí mismos.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleRevealCo2}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
              revealCo2InPublic
                ? 'bg-amber-400 text-slate-950 shadow'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
            title="Mostrar u ocultar el resultado de CO₂ en la tarjeta principal durante la corrección"
          >
            {revealCo2InPublic ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            <span>{revealCo2InPublic ? 'Solución visible en tarjeta' : 'Oculto en vista alumno'}</span>
          </button>

          <button
            type="button"
            onClick={onLockTeacherMode}
            className="px-3.5 py-2 rounded-xl bg-white text-emerald-950 hover:bg-emerald-50 text-xs font-black transition cursor-pointer shadow-xs"
          >
            Salir a Vista Alumnado
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 bg-[#FCFBF7]">
        {/* Left: Exact CO2 Saved + Grams/km Configurator (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Exact Totals */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                  Cantidad exacta de CO₂ salvado
                </p>
                <div className="mt-1 flex items-baseline gap-2 flex-wrap">
                  <AnimatedNumber
                    value={eco.co2Kg}
                    decimals={2}
                    className="font-display text-4xl font-bold text-emerald-800 leading-none"
                  />
                  <span className="text-base font-extrabold text-emerald-700">kg CO₂</span>
                </div>
                <p className="text-xs font-extrabold text-emerald-700/90 mt-1">
                  Equivalente exacto: <strong>{formatNum(totalGramsSaved, 0)} gramos</strong> de CO₂
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Leaf className="w-6 h-6" />
              </div>
            </div>

            {/* Eco Equivalencies (teacher reference) */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-emerald-200/70">
              <div className="rounded-xl bg-white p-2 text-center border border-emerald-100 flex flex-col items-center">
                <EcoSvg type="tree" size={22} />
                <div className="font-display text-sm font-bold text-emerald-950 mt-0.5">
                  {formatNum(eco.trees, 1)}
                </div>
                <div className="text-[10px] font-bold text-emerald-700">árboles/año</div>
              </div>
              <div className="rounded-xl bg-white p-2 text-center border border-amber-100 flex flex-col items-center">
                <EcoSvg type="car" size={22} />
                <div className="font-display text-sm font-bold text-amber-950 mt-0.5">
                  {formatNum(eco.carTrips, 0)}
                </div>
                <div className="text-[10px] font-bold text-amber-800">viajes evitados</div>
              </div>
              <div className="rounded-xl bg-white p-2 text-center border border-sky-100 flex flex-col items-center">
                <EcoSvg type="balloon" size={22} />
                <div className="font-display text-sm font-bold text-sky-950 mt-0.5">
                  {formatNum(eco.giantBalloons, 0)}
                </div>
                <div className="text-[10px] font-bold text-sky-800">globos CO₂</div>
              </div>
            </div>
          </div>

          {/* Grams per km Configurator */}
          <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-amber-600" />
                <span>Consumo medio por kilómetro</span>
              </label>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 text-xs font-black">
                {gramsPerKm} g / km
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="number"
                  min="10"
                  max="500"
                  step="5"
                  value={gramsPerKm}
                  onChange={(e) => {
                    const val = Math.max(10, Math.min(500, parseInt(e.target.value, 10) || 120));
                    onChangeGramsPerKm(val);
                  }}
                  className="w-full pl-3.5 pr-16 py-2 rounded-xl border-2 border-stone-200 focus:border-emerald-600 focus:outline-none text-base font-black text-slate-900"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-400">
                  g/km
                </span>
              </div>

              <div className="flex items-center gap-1">
                {PRESET_GRAMS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onChangeGramsPerKm(g)}
                    className={`px-2.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                      gramsPerKm === g
                        ? 'bg-slate-900 text-white'
                        : 'bg-stone-100 hover:bg-stone-200 text-slate-700'
                    }`}
                  >
                    {g} g
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11px] font-semibold text-slate-500">
              Este valor es el que verán los alumnos como enunciado en la pantalla principal (120 g/km equivale a un turismo medio europeo).
            </p>
          </div>
        </div>

        {/* Right: Worked Classroom Math Solutions (Rule of Three + Conversion Factors) (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-700" />
              <span>Desarrollo para corregir en pizarra</span>
            </h3>

            {/* Optional practice km override for math lessons */}
            <div className="flex items-center gap-2">
              <label className="text-[11px] font-extrabold text-slate-500">
                Probar con otros km:
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={practiceKm}
                onChange={(e) => setPracticeKm(e.target.value)}
                placeholder={`${formatNum(totalKm, 1)} (reales)`}
                className="w-32 px-2.5 py-1 rounded-xl border border-stone-200 bg-[#FAF7F0] text-xs font-extrabold text-slate-800 focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Method 1: Regla de Tres Simple Directa */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2.5">
            <p className="text-xs font-black uppercase tracking-wider text-amber-900">
              1. Por regla de tres simple directa
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm font-bold text-slate-800">
              <div className="bg-white rounded-xl p-3 border border-amber-200/80 space-y-1.5 font-mono">
                <div className="flex items-center justify-between">
                  <span>1 km</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
                  <span className="text-emerald-800">{gramsPerKm} g de CO₂</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>{formatNum(activeKm, 1)} km</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
                  <span className="text-amber-700 font-black">X g de CO₂</span>
                </div>
              </div>

              <div className="bg-white rounded-xl p-3 border border-amber-200/80 flex flex-col justify-center space-y-1">
                <div className="font-mono text-xs sm:text-sm">
                  X = ({formatNum(activeKm, 1)} × {gramsPerKm}) ÷ 1
                </div>
                <div className="font-black text-emerald-800 text-sm sm:text-base">
                  X = {formatNum(activeGrams, 0)} g = {formatNum(activeKg, 2)} kg de CO₂
                </div>
              </div>
            </div>
          </div>

          {/* Method 2: Factores de Conversión */}
          <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-2.5">
            <p className="text-xs font-black uppercase tracking-wider text-sky-900">
              2. Por factores de conversión (de kilómetros a kilogramos)
            </p>
            <div className="bg-white rounded-xl p-3.5 border border-sky-200/80 flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-slate-800">
              <span className="px-2 py-1 rounded-lg bg-stone-100 font-mono">
                {formatNum(activeKm, 1)} km
              </span>
              <span className="font-black text-slate-400">×</span>
              <span className="inline-flex flex-col items-center leading-tight px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-200 font-mono text-[11px] sm:text-xs">
                <span className="border-b border-emerald-400 pb-0.5 text-emerald-900">
                  {gramsPerKm} g CO₂
                </span>
                <span className="pt-0.5 text-slate-600">1 km</span>
              </span>
              <span className="font-black text-slate-400">×</span>
              <span className="inline-flex flex-col items-center leading-tight px-2 py-1 rounded-lg bg-sky-50 border border-sky-200 font-mono text-[11px] sm:text-xs">
                <span className="border-b border-sky-400 pb-0.5 text-sky-900">1 kg CO₂</span>
                <span className="pt-0.5 text-slate-600">1.000 g CO₂</span>
              </span>
              <span className="font-black text-slate-400">=</span>
              <span className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-black text-sm">
                {formatNum(activeKg, 2)} kg CO₂
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
