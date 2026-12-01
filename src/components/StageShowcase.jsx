import React from 'react';
import { Box, Map as MapIcon, Columns2, Play } from 'lucide-react';
import PilgrimScene3D from './PilgrimScene3D';
import CaminoMap from './CaminoMap';
import { formatNum } from '../utils/format';

export default function StageShowcase({
  viewMode,
  onChangeViewMode,
  journey,
  themePrimary,
  boostSignal,
  celebrateSignal,
  lastAddedInfo,
  cinematicSignal,
  lastStepRange,
  onTriggerMapTour,
  onSelectMilestone,
}) {
  const show3D = viewMode === '3d' || viewMode === 'split';
  const showMap = viewMode === 'map' || viewMode === 'split';

  return (
    <section className="bg-white rounded-3xl shadow-md border border-stone-200/80 overflow-hidden">
      {/* Stage Top Bar */}
      <div className="px-4 sm:px-6 py-3.5 bg-gradient-to-r from-stone-50 via-white to-amber-50/60 border-b border-stone-200/70 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-amber-400 text-slate-950 text-base shadow-sm shrink-0">
            {journey.currentMilestone.icon}
          </span>
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
              {journey.currentMilestone.shortName}
              {journey.nextMilestone ? (
                <span className="text-slate-500 font-bold">
                  {' '}
                  → próximo: {journey.nextMilestone.shortName} ({formatNum(journey.kmToNext, 1)} km)
                </span>
              ) : null}
            </div>
            <p className="text-[11px] sm:text-xs font-semibold text-slate-500 truncate">
              {journey.biome.description}
            </p>
          </div>
        </div>

        {/* View Mode Switcher + Quick Map Tour Button */}
        <div className="flex flex-wrap items-center gap-2">
          {viewMode === '3d' && (
            <button
              type="button"
              onClick={onTriggerMapTour}
              className="px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Ver avance en el mapa</span>
            </button>
          )}

          <div className="inline-flex items-center bg-stone-100 p-1 rounded-2xl border border-stone-200">
            <button
              type="button"
              onClick={() => onChangeViewMode('3d')}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                viewMode === '3d'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Box className="w-4 h-4 text-emerald-700" />
              <span>Escena 3D</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeViewMode('map')}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <MapIcon className="w-4 h-4 text-amber-600" />
              <span>Mapa</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeViewMode('split')}
              className={`hidden xl:flex px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold items-center gap-1.5 transition cursor-pointer ${
                viewMode === 'split'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Mostrar escena 3D y mapa lado a lado (ideal para pizarra digital)"
            >
              <Columns2 className="w-4 h-4 text-sky-600" />
              <span>Dividida</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Visual Content */}
      <div className="p-3 sm:p-4 bg-[#FAF8F2]">
        <div
          className={`grid gap-4 ${
            viewMode === 'split' ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {/* 3D Pilgrim Panel (kept mounted when active, cleanly toggled) */}
          <div className={show3D ? 'block' : 'hidden'}>
            <PilgrimScene3D
              lapKm={journey.lapKm}
              totalKm={journey.totalKm}
              currentLap={journey.currentLap}
              completedLaps={journey.completedLaps}
              themePrimary={themePrimary}
              boostSignal={boostSignal}
              celebrateSignal={celebrateSignal}
              lastAddedInfo={lastAddedInfo}
            />
          </div>

          {/* Interactive Leaflet Map Panel */}
          <div className={showMap ? 'block' : 'hidden'}>
            <CaminoMap
              journey={journey}
              themePrimary={themePrimary}
              cinematicSignal={cinematicSignal}
              lastStepRange={lastStepRange}
              onSelectMilestone={onSelectMilestone}
              isVisible={showMap}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
