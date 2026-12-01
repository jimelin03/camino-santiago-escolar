import React from 'react';
import { TrendingUp, Flame, CalendarDays } from 'lucide-react';
import { formatNum } from '../utils/format';

/**
 * Cooperative 14-day school walking evolution chart + collective active-days streak.
 * 100% cooperative (measures collective school momentum, zero individual rankings).
 */
export default function ActivityTrendChart({ dailySeries = [], streakDays = 0, last14DaysKm = 0, activeDaysCount = 0 }) {
  const maxKm = Math.max(1, ...dailySeries.map((d) => d.km));
  const bestDay = dailySeries.reduce(
    (best, d) => (d.km > best.km ? d : best),
    { km: 0, shortLabel: '' }
  );

  return (
    <section className="bg-white/95 rounded-3xl p-5 sm:p-6 shadow-sm border border-stone-200/80 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" style={{ color: 'var(--school-primary)' }} />
            <span>Evolución cooperativa · Últimos 14 días</span>
          </h3>
          <p className="text-xs font-semibold text-slate-500 mt-0.5">
            Total en las últimas dos semanas:{' '}
            <strong className="text-emerald-700">{formatNum(last14DaysKm, 1)} km</strong>
            {bestDay.km > 0 && (
              <span>
                {' '}
                · Día récord del cole: <strong className="text-slate-700">{bestDay.shortLabel} ({formatNum(bestDay.km, 1)} km)</strong>
              </span>
            )}
          </p>
        </div>

        {/* Cooperative Streak Pill */}
        <div className="flex items-center gap-2">
          <div className="px-3.5 py-2 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <div className="font-display text-base font-bold text-amber-950 leading-none">
                {streakDays} {streakDays === 1 ? 'día seguido' : 'días seguidos'}
              </div>
              <div className="text-[10px] font-extrabold text-amber-800 mt-0.5">
                Racha del colegio
              </div>
            </div>
          </div>

          <div className="hidden sm:flex px-3.5 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 items-center gap-2">
            <CalendarDays className="w-4 h-4 text-emerald-700" />
            <div>
              <div className="font-display text-base font-bold text-emerald-950 leading-none">
                {activeDaysCount}
              </div>
              <div className="text-[10px] font-extrabold text-emerald-700 mt-0.5">
                días activos
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive 14-day Visual Column Chart */}
      <div className="pt-3 pb-1 px-2 rounded-2xl bg-[#FAF7F0] border border-stone-200/70">
        <div className="grid grid-cols-14 gap-1.5 sm:gap-2 items-end h-32 sm:h-36 pt-5">
          {dailySeries.map((day) => {
            const pct = day.km > 0 ? Math.max(10, Math.round((day.km / maxKm) * 100)) : 0;
            return (
              <div
                key={day.key}
                className="flex flex-col items-center justify-end h-full group relative"
                title={`${day.shortLabel}: ${formatNum(day.km, 1)} km`}
              >
                {/* Value label above bar on hover or for non-zero bars */}
                {day.km > 0 && (
                  <span className="text-[9px] sm:text-[10px] font-black text-emerald-800 mb-1 opacity-85 group-hover:opacity-100">
                    {formatNum(day.km, day.km >= 10 ? 0 : 1)}
                  </span>
                )}

                {/* Bar */}
                <div className="w-full flex-1 flex items-end justify-center">
                  <div
                    className={`w-full max-w-[26px] rounded-t-lg transition-all duration-500 ${
                      day.km > 0
                        ? day.isToday
                          ? 'bg-amber-400 ring-2 ring-amber-300/70'
                          : 'bg-emerald-600 group-hover:bg-emerald-500'
                        : 'bg-stone-200/80 h-[4px]'
                    }`}
                    style={day.km > 0 ? { height: `${pct}%` } : undefined}
                  />
                </div>

                {/* Day Label */}
                <span
                  className={`mt-1.5 text-[9px] sm:text-[10px] font-extrabold uppercase ${
                    day.isToday ? 'text-amber-700' : 'text-slate-400'
                  }`}
                >
                  {day.isToday ? 'Hoy' : day.weekday}
                </span>
                <span className="text-[8px] font-bold text-slate-400 hidden sm:block leading-none">
                  {day.shortLabel.slice(0, 5)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
