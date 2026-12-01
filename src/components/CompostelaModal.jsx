import React from 'react';
import { X, Printer, Award } from 'lucide-react';
import { formatNum, formatDateLong } from '../utils/format';

export default function CompostelaModal({
  isOpen,
  school,
  journey,
  eco,
  classes,
  studentsCount,
  onClose,
}) {
  if (!isOpen) return null;

  const completedText =
    journey.completedLaps >= 1
      ? `${journey.completedLaps} ${journey.completedLaps === 1 ? 'Camino completo' : 'Caminos completos'} desde Madrid hasta Santiago de Compostela`
      : `el reto educativo «El Camino de Santiago Escolar» alcanzando ${journey.currentMilestone.name}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div
        id="compostela-printable"
        className="bg-[#FFFDF7] rounded-3xl max-w-2xl w-full p-7 sm:p-10 shadow-2xl border-8 border-double text-center relative space-y-5 my-auto"
        style={{ borderColor: 'var(--school-primary)' }}
      >
        <button
          type="button"
          onClick={onClose}
          className="no-print absolute top-4 right-4 w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 text-slate-600 flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* School Custom Logo OR Classic Scallop Emblem */}
        <div className="flex justify-center">
          <div className="w-24 h-24 rounded-3xl bg-amber-400/95 p-2 flex items-center justify-center shadow-lg border-4 border-amber-200 overflow-hidden">
            {school.logoDataUrl ? (
              <img
                src={school.logoDataUrl}
                alt={`Escudo oficial de ${school.name}`}
                className="w-full h-full object-contain rounded-2xl bg-white p-1"
              />
            ) : (
              <span className="text-5xl leading-none" role="img" aria-label="Concha Jacobea">
                🐚
              </span>
            )}
          </div>
        </div>

        <div>
          <p
            className="text-xs font-extrabold uppercase tracking-[0.22em]"
            style={{ color: 'var(--school-primary)' }}
          >
            Certificado Oficial de Movilidad Sostenible Escolar
          </p>
          <h3
            className="font-display text-3xl sm:text-4xl font-bold mt-1"
            style={{ color: 'var(--school-primary-dark)' }}
          >
            Compostela Escolar
          </h3>
        </div>

        <p className="text-slate-700 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
          Se certifica con orgullo que{' '}
          <strong className="text-slate-950 font-black">
            {school.name}
            {school.city ? ` (${school.city})` : ''}
          </strong>{' '}
          ha recorrido en equipo <strong>{completedText}</strong>, fomentando hábitos saludables,
          compañerismo y cuidado del planeta con {studentsCount}{' '}
          {studentsCount === 1 ? 'perfil participante' : 'perfiles participantes'} en {classes.length}{' '}
          {classes.length === 1 ? 'grupo' : 'grupos'}.
        </p>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-y border-stone-200">
          <div>
            <p className="text-[11px] font-extrabold uppercase text-slate-400">Distancia total</p>
            <p className="font-display text-2xl font-bold text-slate-900">
              {formatNum(journey.totalKm, 1)} km
            </p>
          </div>
          <div>
            <p className="text-[11px] font-extrabold uppercase text-slate-400">Vueltas completas</p>
            <p className="font-display text-2xl font-bold text-amber-600">
              {journey.completedLaps} 🏆
            </p>
          </div>
          <div>
            <p className="text-[11px] font-extrabold uppercase text-slate-400">CO₂ ahorrado</p>
            <p className="font-display text-2xl font-bold text-emerald-700">
              {formatNum(eco.co2Kg, 1)} kg
            </p>
          </div>
          <div>
            <p className="text-[11px] font-extrabold uppercase text-slate-400">Equivalencia</p>
            <p className="font-display text-2xl font-bold text-emerald-800">
              {formatNum(eco.trees, 1)} 🌳
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-slate-500">
          <Award className="w-4 h-4 text-amber-500" />
          <span>
            Ruta fija: Camino de Madrid (Km 0 → Santiago · 680 km) · Expedido el {formatDateLong()}
          </span>
        </div>

        <div className="no-print flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-6 py-3 rounded-2xl text-white font-extrabold text-sm shadow-lg flex items-center gap-2 cursor-pointer"
            style={{ backgroundColor: 'var(--school-primary)' }}
          >
            <Printer className="w-4 h-4 text-amber-300" />
            <span>Imprimir o guardar en PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}
