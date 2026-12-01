import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import {
  Maximize2,
  Navigation,
  Play,
  MapPin,
  Layers,
  Map as MapIcon,
  Compass,
  Globe,
  Lock,
  Video,
} from 'lucide-react';
import { MILESTONES, TOTAL_KM } from '../data/milestones';
import { getCoordsAtKm, getFullRouteCoords, getRouteSegmentCoords } from '../utils/geo';
import { formatNum } from '../utils/format';
import {
  getWalkingPilgrimMapSvgHtml,
  getMilestoneSvgMarkup,
  MilestoneSvgIcon,
} from './CaminoIcons';

// 100% Free, Zero-API-Key verified tile layers for Spain (zero emojis)
const MAP_STYLES = {
  ign: {
    id: 'ign',
    label: 'Mapa España',
    url: 'https://www.ign.es/wmts/ign-base?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=IGNBaseTodo&STYLE=default&TILEMATRIXSET=GoogleMapsCompatible&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image/jpeg',
    attribution: '&copy; Instituto Geográfico Nacional (IGN España)',
    maxZoom: 17,
  },
  osm: {
    id: 'osm',
    label: 'Callejero',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 18,
  },
  satellite: {
    id: 'satellite',
    label: 'Satélite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri World Imagery',
    maxZoom: 17,
  },
};

function createWalkingPilgrimDivIcon(themePrimary, facingLeft = true) {
  return L.divIcon({
    className: 'custom-pilgrim-icon',
    iconSize: [58, 60],
    iconAnchor: [29, 52],
    html: `
      <div style="position:relative;width:58px;height:60px;display:flex;align-items:center;justify-content:center;">
        <div class="pilgrim-pulse-ring" style="position:absolute;bottom:2px;width:36px;height:18px;border-radius:999px;background:#F4B915;opacity:0.65;"></div>
        <div style="position:absolute;bottom:4px;width:34px;height:12px;border-radius:999px;background:${themePrimary};border:2.5px solid #F4B915;box-shadow:0 4px 10px rgba(0,0,0,0.28);"></div>
        <div style="position:relative;transform:translateY(-4px);">
          ${getWalkingPilgrimMapSvgHtml(facingLeft)}
        </div>
      </div>
    `,
  });
}

function createMilestoneDivIcon(milestone, reachedInLap, unlockedHistorically, isNext) {
  const bg = reachedInLap
    ? '#F4B915'
    : unlockedHistorically
      ? '#D1FAE5'
      : isNext
        ? '#FFFFFF'
        : '#F1F5F9';
  const border = reachedInLap
    ? '#163928'
    : unlockedHistorically
      ? '#059669'
      : isNext
        ? '#D98A16'
        : '#94A3B8';
  const size = milestone.km === 0 || milestone.km === TOTAL_KM ? 36 : isNext ? 32 : 28;

  const lockSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
  const targetSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2.4"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.5" fill="#D97706"/></svg>`;
  const inner =
    reachedInLap || unlockedHistorically
      ? getMilestoneSvgMarkup(milestone.id, size - 10)
      : isNext
        ? targetSvg
        : lockSvg;

  return L.divIcon({
    className: 'custom-milestone-icon',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `
      <div style="
        width:${size}px;
        height:${size}px;
        border-radius:999px;
        background:${bg};
        border:2.5px solid ${border};
        box-shadow:0 3px 10px rgba(15,23,42,0.24);
        display:flex;
        align-items:center;
        justify-content:center;
        cursor:pointer;
        transition:transform 0.2s;
      " title="${milestone.name} (Km ${milestone.km})">
        ${inner}
      </div>
    `,
  });
}

export default function CaminoMap({
  journey,
  themePrimary = '#1F5E43',
  cinematicSignal,
  lastStepRange,
  onSelectMilestone,
  isVisible = true,
  heightClass = 'h-[360px] sm:h-[440px] lg:h-[470px]',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const completedLineRef = useRef(null);
  const flowDashLineRef = useRef(null);
  const glowLineRef = useRef(null);
  const animatedSegRef = useRef(null);
  const pilgrimMarkerRef = useRef(null);
  const milestoneMarkersRef = useRef([]);
  const timersRef = useRef([]);
  const animRafRef = useRef(null);

  const [tourStatus, setTourStatus] = useState('');
  const [mapStyleId, setMapStyleId] = useState('ign');

  const clearPendingAnimations = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
    if (animRafRef.current) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
  }, []);

  // Initialize Leaflet Map once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [41.75, -5.85],
      zoom: 6,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    const initialStyle = MAP_STYLES.ign;
    tileLayerRef.current = L.tileLayer(initialStyle.url, {
      attribution: initialStyle.attribution,
      maxZoom: initialStyle.maxZoom,
    }).addTo(map);

    const fullCoords = getFullRouteCoords();

    // Remaining route soft dashed guideline
    L.polyline(fullCoords, {
      color: '#475569',
      weight: 4,
      opacity: 0.48,
      dashArray: '8, 10',
      lineCap: 'round',
    }).addTo(map);

    // Completed Camino route: rich forest shadow + golden road + animated moving light dashes
    glowLineRef.current = L.polyline([], {
      color: '#15402E',
      weight: 11,
      opacity: 0.42,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(map);

    completedLineRef.current = L.polyline([], {
      color: '#F4B915',
      weight: 6,
      opacity: 1,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(map);

    flowDashLineRef.current = L.polyline([], {
      color: '#FFFBEB',
      weight: 2.5,
      opacity: 0.85,
      dashArray: '6, 12',
      lineCap: 'round',
      className: 'camino-animated-trail',
    }).addTo(map);

    // Animated emerald highlight during cinematic progression
    animatedSegRef.current = L.polyline([], {
      color: '#10B981',
      weight: 7,
      opacity: 0.92,
      lineCap: 'round',
    }).addTo(map);

    // Animated Walking SVG Pilgrim Marker (facing NW toward Santiago!)
    pilgrimMarkerRef.current = L.marker(getCoordsAtKm(0), {
      icon: createWalkingPilgrimDivIcon(themePrimary, true),
      zIndexOffset: 1000,
    }).addTo(map);

    mapRef.current = map;

    const bounds = L.latLngBounds(fullCoords);
    map.fitBounds(bounds, { padding: [36, 36] });

    const ro = new ResizeObserver(() => {
      map.invalidateSize();
    });
    ro.observe(el);

    return () => {
      clearPendingAnimations();
      ro.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, [clearPendingAnimations]);

  // Switch base map tile layer cleanly
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const style = MAP_STYLES[mapStyleId] || MAP_STYLES.ign;
    if (tileLayerRef.current) {
      tileLayerRef.current.remove();
    }
    tileLayerRef.current = L.tileLayer(style.url, {
      attribution: style.attribution,
      maxZoom: style.maxZoom,
    }).addTo(map);
    tileLayerRef.current.bringToBack();
  }, [mapStyleId]);

  useEffect(() => {
    if (isVisible && mapRef.current) {
      const id = setTimeout(() => mapRef.current?.invalidateSize(), 120);
      return () => clearTimeout(id);
    }
  }, [isVisible]);

  // Update route trail, animated walking pilgrim marker & 13 illustrated landmark pins
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const completedCoords = getRouteSegmentCoords(0, journey.lapKm);
    glowLineRef.current?.setLatLngs(completedCoords);
    completedLineRef.current?.setLatLngs(completedCoords);
    flowDashLineRef.current?.setLatLngs(completedCoords);

    // Compute facing direction toward next milestone (generally West -> facingLeft = true)
    const nextMs = journey.nextMilestone || MILESTONES[MILESTONES.length - 1];
    const facingLeft = (nextMs?.lng ?? -8.54) <= journey.currentCoords[1];

    pilgrimMarkerRef.current?.setIcon(createWalkingPilgrimDivIcon(themePrimary, facingLeft));
    pilgrimMarkerRef.current?.setLatLng(journey.currentCoords);
    pilgrimMarkerRef.current?.bindTooltip(
      `<div style="font-weight:800;font-size:12px;">Vuelta ${journey.currentLap} · Km ${formatNum(journey.lapKm, 1)} / ${TOTAL_KM}</div>`,
      { direction: 'top', offset: [0, -48] }
    );

    milestoneMarkersRef.current.forEach((m) => m.remove());
    milestoneMarkersRef.current = [];

    MILESTONES.forEach((ms) => {
      const reachedInLap = journey.lapKm >= ms.km || ms.km === 0;
      const unlockedHistorically = journey.completedLaps >= 1 || reachedInLap;
      const isNext = journey.nextMilestone?.id === ms.id;

      const marker = L.marker(ms.coords, {
        icon: createMilestoneDivIcon(ms, reachedInLap, unlockedHistorically, isNext),
        zIndexOffset: isNext ? 600 : reachedInLap ? 400 : 200,
      }).addTo(map);

      marker.bindTooltip(
        `<div style="font-weight:800;font-size:12px;">${ms.shortName} · Km ${ms.km}</div>`,
        { direction: 'top', offset: [0, -16] }
      );

      marker.on('click', () => {
        clearPendingAnimations();
        map.flyTo(ms.coords, 9.5, { duration: 1.1 });
        if (unlockedHistorically && onSelectMilestone) {
          onSelectMilestone(ms);
        }
      });

      milestoneMarkersRef.current.push(marker);
    });
  }, [journey, themePrimary, onSelectMilestone, clearPendingAnimations]);

  const fitFullRoute = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    clearPendingAnimations();
    setTourStatus('');
    const bounds = L.latLngBounds(getFullRouteCoords());
    map.flyToBounds(bounds, { padding: [36, 36], duration: 1.2 });
  }, [clearPendingAnimations]);

  const zoomToCurrent = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    clearPendingAnimations();
    setTourStatus('');
    map.flyTo(journey.currentCoords, 9.5, { duration: 1.3 });
  }, [journey.currentCoords, clearPendingAnimations]);

  // 3-Step Cinematic Zoom Sequence with walking pilgrim gliding along the walked stretch
  const playCinematicTour = useCallback(
    (stepRange = null) => {
      const map = mapRef.current;
      if (!map) return;
      clearPendingAnimations();

      const fullBounds = L.latLngBounds(getFullRouteCoords());
      setTourStatus('1/3 · Vista aérea: Madrid (Km 0) → Santiago (680 km)');
      animatedSegRef.current?.setLatLngs([]);

      map.flyToBounds(fullBounds, { padding: [34, 34], duration: 1.0 });

      const t1 = setTimeout(() => {
        if (!mapRef.current) return;
        const fromKm = stepRange ? stepRange.fromLapKm : Math.max(0, journey.lapKm - 25);
        const toKm = journey.lapKm;

        setTourStatus(`2/3 · Avanzando hasta nuestra posición (Km ${formatNum(toKm, 1)})`);
        mapRef.current.flyTo(getCoordsAtKm(toKm), 9.2, { duration: 1.65 });

        const animStart = performance.now();
        const animDur = 1550;
        const stepAnim = (now) => {
          const t = Math.min(1, (now - animStart) / animDur);
          const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const interpKm = fromKm + (toKm - fromKm) * ease;
          const pt = getCoordsAtKm(interpKm);
          pilgrimMarkerRef.current?.setLatLng(pt);
          animatedSegRef.current?.setLatLngs(getRouteSegmentCoords(fromKm, interpKm));
          if (t < 1) {
            animRafRef.current = requestAnimationFrame(stepAnim);
          }
        };
        animRafRef.current = requestAnimationFrame(stepAnim);
      }, 1250);

      const t2 = setTimeout(() => {
        if (!mapRef.current) return;
        const nextMs = journey.nextMilestone || MILESTONES[MILESTONES.length - 1];
        setTourStatus(`3/3 · Próximo objetivo: ${nextMs.shortName} (a ${formatNum(journey.kmToNext, 1)} km)`);
        const focusBounds = L.latLngBounds([journey.currentCoords, nextMs.coords]);
        mapRef.current.flyToBounds(focusBounds, {
          padding: [65, 65],
          maxZoom: 9.5,
          duration: 1.4,
        });
      }, 3350);

      const t3 = setTimeout(() => {
        animatedSegRef.current?.setLatLngs([]);
        setTourStatus('');
      }, 6200);

      timersRef.current = [t1, t2, t3];
    },
    [journey, clearPendingAnimations]
  );

  useEffect(() => {
    if (!cinematicSignal || !isVisible) return;
    const t = setTimeout(() => {
      playCinematicTour(lastStepRange);
    }, 180);
    return () => clearTimeout(t);
  }, [cinematicSignal, isVisible, lastStepRange, playCinematicTour]);

  const renderStyleIcon = (id) => {
    if (id === 'ign') return <Compass className="w-3.5 h-3.5" />;
    if (id === 'osm') return <MapIcon className="w-3.5 h-3.5" />;
    return <Globe className="w-3.5 h-3.5" />;
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Map Viewport — `isolate z-0` traps Leaflet internal z-400 panes so they NEVER bleed over modals! */}
      <div
        className={`isolate relative z-0 w-full ${heightClass} rounded-2xl overflow-hidden border border-stone-200 shadow-inner`}
      >
        <div ref={containerRef} className="w-full h-full" />

        {/* Map Action Bar */}
        <div className="absolute top-2.5 right-2.5 z-[450] flex flex-wrap justify-end gap-1.5 sm:gap-2 max-w-[82%]">
          <button
            type="button"
            onClick={() => playCinematicTour(lastStepRange)}
            className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-[11px] sm:text-xs shadow-lg flex items-center gap-1.5 transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current shrink-0" />
            <span className="hidden sm:inline">Ver nuestro avance en el mapa</span>
            <span className="sm:hidden">Ver avance</span>
          </button>
          <button
            type="button"
            onClick={fitFullRoute}
            className="px-2.5 sm:px-3 py-2 rounded-xl bg-white/95 hover:bg-white text-slate-800 font-extrabold text-xs shadow-md flex items-center gap-1.5 transition cursor-pointer"
            title="Ver recorrido completo de Madrid a Santiago"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Recorrido completo</span>
          </button>
          <button
            type="button"
            onClick={zoomToCurrent}
            className="px-2.5 sm:px-3 py-2 rounded-xl bg-white/95 hover:bg-white text-slate-800 font-extrabold text-xs shadow-md flex items-center gap-1.5 transition cursor-pointer"
            title="Centrar en posición actual"
          >
            <Navigation className="w-3.5 h-3.5 text-emerald-700" />
            <span className="hidden md:inline">Posición actual</span>
          </button>
        </div>

        {/* Map Style Switcher (IGN España / Callejero / Satélite — zero emojis) */}
        <div className="absolute bottom-2.5 left-2.5 z-[450] inline-flex items-center gap-1 bg-white/95 p-1 rounded-xl shadow-md border border-stone-200 backdrop-blur-sm">
          <Layers className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-0.5 hidden sm:block" />
          {Object.values(MAP_STYLES).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setMapStyleId(st.id)}
              className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition cursor-pointer flex items-center gap-1 ${
                mapStyleId === st.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-stone-100'
              }`}
            >
              {renderStyleIcon(st.id)}
              <span>{st.label}</span>
            </button>
          ))}
        </div>

        {/* Cinematic Tour Status Badge inside map */}
        {tourStatus && (
          <div className="absolute bottom-14 sm:bottom-4 left-1/2 -translate-x-1/2 z-[450] px-3.5 py-2 rounded-2xl bg-slate-900/92 text-white text-[11px] sm:text-xs font-extrabold shadow-xl border border-amber-400/80 whitespace-nowrap flex items-center gap-1.5 max-w-[92%] truncate">
            <Video className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">{tourStatus}</span>
          </div>
        )}
      </div>

      {/* Quick Clickable Illustrated Milestones Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scroll">
        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 shrink-0 flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-amber-600" /> Hitos:
        </span>
        {MILESTONES.map((ms) => {
          const unlocked = journey.completedLaps >= 1 || journey.lapKm >= ms.km || ms.km === 0;
          const reachedThisLap = journey.lapKm >= ms.km || ms.km === 0;
          return (
            <button
              key={ms.id}
              type="button"
              onClick={() => {
                if (mapRef.current) {
                  clearPendingAnimations();
                  mapRef.current.flyTo(ms.coords, 9.5, { duration: 1.1 });
                }
                if (unlocked && onSelectMilestone) onSelectMilestone(ms);
              }}
              className={`shrink-0 px-2.5 py-1 rounded-xl text-xs font-extrabold border transition flex items-center gap-1.5 cursor-pointer ${
                reachedThisLap
                  ? 'bg-amber-50 border-amber-400 text-slate-900 hover:bg-amber-100'
                  : unlocked
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                    : 'bg-stone-100 border-stone-200 text-slate-400 hover:text-slate-600'
              }`}
              title={unlocked ? `Ver ficha de ${ms.name}` : `Se desbloquea en el Km ${ms.km}`}
            >
              {unlocked ? (
                <MilestoneSvgIcon milestoneId={ms.id} size={16} />
              ) : (
                <Lock className="w-3 h-3 text-slate-400" />
              )}
              <span>{ms.shortName}</span>
              <span className="opacity-70">{ms.km}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
