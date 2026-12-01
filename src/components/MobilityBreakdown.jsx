import React from 'react';
import { BarChart3, HeartHandshake } from 'lucide-react';
import { TRANSPORTS, SCOPES } from '../data/avatars';
import { formatNum } from '../utils/format';

export default function MobilityBreakdown({
  totalKm,
  byTransport,
  byScope,
  classes,
  classStats,
  cooperativeOnlyDisplay,
}) {
  const maxBase = Math.max(totalKm, 0.1);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Transport & Scope Breakdown (6 cols) */}
      <div className="lg:col-span-6 bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-stone-200/80 flex flex-col justify-between gap-5">
        <div>
          <h3 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5" style={{ color: 'var(--school-primary)' }} />
            <span>Desglose de movilidad activa</span>
          </h3>
          <div className="space-y-3.5">
            {TRANSPORTS.map((t) => {
              const km = byTransport[t.id] || 0;
              const pct = Math.min(100, (km / maxBase) * 100);
              return (
                <div key={t.id}>
                  <div className="flex justify-between text-sm font-extrabold mb-1">
                    <span className="text-slate-800">
                      {t.emoji} {t.label}
                    </span>
                    <span style={{ color: t.color }}>
                      {formatNum(km, 1)} km ({formatNum(pct, 0)}%)
                    </span>
                  </div>
                  <div className="w-full h-3 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: t.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Scope cards */}
        <div className="pt-4 border-t border-stone-100 grid grid-cols-2 gap-3">
          {SCOPES.map((sc) => {
            const km = byScope[sc.id] || 0;
            const isCole = sc.id === 'cole';
            return (
              <div
                key={sc.id}
                className={`p-3.5 rounded-2xl border ${
                  isCole
                    ? 'bg-emerald-50/70 border-emerald-100 text-emerald-950'
                    : 'bg-amber-50/70 border-amber-100 text-amber-950'
                }`}
              >
                <div className="text-xs font-extrabold opacity-80">
                  {sc.emoji} {sc.label}
                </div>
                <div className="font-display text-2xl font-bold mt-0.5">
                  {formatNum(km, 1)} km
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cooperative Class Contribution (6 cols) */}
      <div className="lg:col-span-6 bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-stone-200/80 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-amber-600" />
              <span>Aportación cooperativa por clases</span>
            </h3>
          </div>
          <p className="text-xs font-semibold text-slate-500 mb-4">
            No es una competición: cada grupo suma su granito de arena para llevar juntos al peregrino hasta Santiago.
          </p>

          <div className="space-y-3">
            {classes.map((cls) => {
              const st = classStats[cls.id] || { km: 0, trips: 0 };
              const pct = Math.min(100, (st.km / maxBase) * 100);
              return (
                <div key={cls.id}>
                  <div className="flex items-center justify-between text-sm font-extrabold mb-1">
                    <span className="text-slate-800 flex items-center gap-1.5">
                      <span>{cls.icon}</span>
                      <span>{cls.name}</span>
                    </span>
                    <span className="text-slate-700">
                      {cooperativeOnlyDisplay
                        ? `${st.trips} aportaciones ⭐`
                        : `${formatNum(st.km, 1)} km`}
                    </span>
                  </div>
                  <div className="w-full h-3 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: cls.color || '#2E6B4E' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80 text-xs font-bold text-slate-600 flex items-center justify-between">
          <span>🐚 Reto infinito del centro: cada 680 km completados sumáis una nueva vuelta.</span>
        </div>
      </div>
    </section>
  );
}
