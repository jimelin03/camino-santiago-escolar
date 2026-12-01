import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import { Maximize2, Navigation, Play, MapPin, Layers } from 'lucide-react';
import { MILESTONES, TOTAL_KM } from '../data/milestones';
import { getCoordsAtKm, getFullRouteCoords, getRouteSegmentCoords } from '../utils/geo';
import { formatNum } from '../utils/format';

// 100% Free, Zero-API-Key verified tile layers for Spain
const MAP_STYLES = {
  ign: {
    id: 'ign',
    label: 'Mapa España',
    emoji: '🇪🇸',
    url: 'https://www.ign.es/wmts/ign-base?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=IGNBaseTodo&STYLE=default&TILEMATRIXSET=GoogleMapsCompatible&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image/jpeg',
    attribution: '&copy; Instituto Geográfico Nacional (IGN España)',
    maxZoom: 17,
  },
  osm: {
    id: 'osm',
    label: 'Callejero',
    emoji: '🗺️',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 18,
  },
  satellite: {
    id: 'satellite',
    label: 'Satélite',
    emoji: '🛰️',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri World Imagery',
    maxZoom: 17,
  },
};

function createPilgrimDivIcon(themePrimary) {
  return L.divIcon({
    className: 'custom-pilgrim-icon',
    iconSize: [52, 52],
    iconAnchor: [26, 44],
    html: `
      <div style="position:relative;width:52px;height:52px;display:flex;align-items:center;justify-content:center;">
        <div class="pilgrim-pulse-ring" style="position:absolute;width:44px;height:44px;border-radius:999px;background:#F2B705;opacity:0.65;"></div>
        <div style="position:relative;width:42px;height:42px;border-radius:999px;background:${themePrimary};border:3px solid #F2B705;box-shadow:0 6px 16px rgba(0,0,0,0.32);display:flex;align-items:center;justify-content:center;font-size:21px;">
          🥾
        </div>
        <div style="position:absolute;bottom:2px;width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:9px solid #F2B705;"></div>
      </div>
    `,
  });
}

function createMilestoneDivIcon(milestone, reachedInLap, unlockedHistorically, isNext) {
  const bg = reachedInLap
    ? '#F2B705'
    : unlockedHistorically
      ? '#10B981'
      : isNext
        ? '#FFFFFF'
        : '#F1F5F9';
  const border = reachedInLap
    ? '#163928'
    : unlockedHistorically
      ? '#065F46'
      : isNext
        ? '#D98A16'
        : '#94A3B8';
  const size = milestone.km === 0 || milestone.km === TOTAL_KM ? 34 : isNext ? 30 : 26;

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
        box-shadow:0 3px 10px rgba(15,23,42,0.22);
        display:flex;
        align-items:center;
        justify-content:center;
        font-size:${size > 28 ? 15 : 13}px;
        cursor:pointer;
        transition:transform 0.2s;
      " title="${milestone.name} (Km ${milestone.km})">
        ${reachedInLap ? milestone.icon : unlockedHistorically ? '✓' : isNext ? '🎯' : '🔒'}
      </div>
    `,
  });
}

export default function CaminoMap({
  journey,
  themePrimary = '#21523B',
  cinematicSignal,
  lastStepRange,
  onSelectMilestone,
  isVisible = true,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const completedLineRef = useRef(null);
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

    // Free official IGN España tiles (zero API key, zero watermarks)
    const initialStyle = MAP_STYLES.ign;
    tileLayerRef.current = L.tileLayer(initialStyle.url, {
      attribution: initialStyle.attribution,
      maxZoom: initialStyle.maxZoom,
    }).addTo(map);

    const fullCoords = getFullRouteCoords();

    // Remaining route dashed base line
    L.polyline(fullCoords, {
      color: '#475569',
      weight: 4,
      opacity: 0.5,
      dashArray: '8, 10',
      lineCap: 'round',
    }).addTo(map);

    // Completed trail outer glow + vibrant inner Camino gold line
    glowLineRef.current = L.polyline([], {
      color: '#163928',
      weight: 10,
      opacity: 0.35,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(map);

    completedLineRef.current = L.polyline([], {
      color: '#F2B705',
      weight: 5.5,
      opacity: 1,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(map);

    // Animated pulse highlight for recently walked stretch
    animatedSegRef.current = L.polyline([], {
      color: '#10B981',
      weight: 7,
      opacity: 0.9,
      lineCap: 'round',
    }).addTo(map);

    // Pilgrim Marker
    pilgrimMarkerRef.current = L.marker(getCoordsAtKm(0), {
      icon: createPilgrimDivIcon(themePrimary),
      zIndexOffset: 1000,
    }).addTo(map);

    mapRef.current = map;

    // Fit full route initially
    const bounds = L.latLngBounds(fullCoords);
    map.fitBounds(bounds, { padding: [36, 36] });

    // ResizeObserver for Split View / Tab changes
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

  // Switch base map tile layer cleanly without resetting map view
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

  // Invalidate size whenever visibility changes
  useEffect(() => {
    if (isVisible && mapRef.current) {
      const id = setTimeout(() => mapRef.current?.invalidateSize(), 120);
      return () => clearTimeout(id);
    }
  }, [isVisible]);

  // Update route trail, pilgrim marker & 13 milestone pins whenever progress or theme changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const completedCoords = getRouteSegmentCoords(0, journey.lapKm);
    glowLineRef.current?.setLatLngs(completedCoords);
    completedLineRef.current?.setLatLngs(completedCoords);

    pilgrimMarkerRef.current?.setIcon(createPilgrimDivIcon(themePrimary));
    pilgrimMarkerRef.current?.setLatLng(journey.currentCoords);
    pilgrimMarkerRef.current?.bindTooltip(
      `<div style="font-weight:800;font-size:12px;">Vuelta ${journey.currentLap} · Km ${formatNum(journey.lapKm, 1)} / ${TOTAL_KM}</div>`,
      { direction: 'top', offset: [0, -36] }
    );

    // Refresh milestone markers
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
        `<div style="font-weight:800;font-size:12px;">${ms.icon} ${ms.shortName} · Km ${ms.km}</div>`,
        { direction: 'top', offset: [0, -14] }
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

  // Helper controls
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

  /**
   * 3-Step Cinematic Zoom Sequence:
   * 1. Aerial overview of Spain (Madrid -> Santiago)
   * 2. Smooth flyTo zoom into current school location + animated trail progression
   * 3. Frame current position alongside the next upcoming milestone
   */
  const playCinematicTour = useCallback(
    (stepRange = null) => {
      const map = mapRef.current;
      if (!map) return;
      clearPendingAnimations();

      const fullBounds = L.latLngBounds(getFullRouteCoords());
      setTourStatus('1/3 · Vista aérea: Madrid (Km 0) → Santiago (680 km)');
      animatedSegRef.current?.setLatLngs([]);

      // Step 1: Aerial overview across Spain
      map.flyToBounds(fullBounds, { padding: [34, 34], duration: 1.0 });

      const t1 = setTimeout(() => {
        if (!mapRef.current) return;
        const fromKm = stepRange ? stepRange.fromLapKm : Math.max(0, journey.lapKm - 25);
        const toKm = journey.lapKm;

        setTourStatus(`2/3 · Acercándonos a nuestra posición (Km ${formatNum(toKm, 1)})`);
        mapRef.current.flyTo(getCoordsAtKm(toKm), 9.2, { duration: 1.65 });

        // Animate the pilgrim sliding along the latest walked stretch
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

  // Auto-run cinematic tour when triggered from outside (e.g. "Ver nuestro avance" or after adding km while viewing map)
  useEffect(() => {
    if (!cinematicSignal || !isVisible) return;
    const t = setTimeout(() => {
      playCinematicTour(lastStepRange);
    }, 180);
    return () => clearTimeout(t);
  }, [cinematicSignal, isVisible, lastStepRange, playCinematicTour]);

  return (
    <div className="flex flex-col gap-3">
      {/* Map Viewport */}
      <div className="relative w-full h-[380px] sm:h-[440px] lg:h-[470px] rounded-2xl overflow-hidden border border-stone-200 shadow-inner">
        <div ref={containerRef} className="w-full h-full" />

        {/* Map Action Bar */}
        <div className="absolute top-3 right-3 z-[400] flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => playCinematicTour(lastStepRange)}
            className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm shadow-lg flex items-center gap-1.5 transition cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Ver nuestro avance en el mapa</span>
          </button>
          <button
            type="button"
            onClick={fitFullRoute}
            className="px-3 py-2 rounded-xl bg-white/95 hover:bg-white text-slate-800 font-extrabold text-xs shadow-md flex items-center gap-1.5 transition cursor-pointer"
            title="Ver recorrido completo de Madrid a Santiago"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Recorrido completo</span>
          </button>
          <button
            type="button"
            onClick={zoomToCurrent}
            className="px-3 py-2 rounded-xl bg-white/95 hover:bg-white text-slate-800 font-extrabold text-xs shadow-md flex items-center gap-1.5 transition cursor-pointer"
            title="Centrar en posición actual"
          >
            <Navigation className="w-3.5 h-3.5 text-emerald-700" />
            <span className="hidden sm:inline">Posición actual</span>
          </button>
        </div>

        {/* Map Style Switcher (IGN España / OSM / Satélite) */}
        <div className="absolute bottom-3 left-3 z-[400] inline-flex items-center gap-1 bg-white/95 p-1 rounded-xl shadow-md border border-stone-200 backdrop-blur-sm">
          <Layers className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-0.5 hidden sm:block" />
          {Object.values(MAP_STYLES).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setMapStyleId(st.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition cursor-pointer flex items-center gap-1 ${
                mapStyleId === st.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-stone-100'
              }`}
            >
              <span>{st.emoji}</span>
              <span>{st.label}</span>
            </button>
          ))}
        </div>

        {/* Cinematic Tour Status Toast inside map */}
        {tourStatus && (
          <div className="absolute bottom-14 sm:bottom-4 left-1/2 -translate-x-1/2 z-[400] px-4 py-2 rounded-2xl bg-slate-900/90 text-white text-xs sm:text-sm font-extrabold shadow-xl border border-amber-400/80 whitespace-nowrap">
            🎥 {tourStatus}
          </div>
        )}
      </div>

      {/* Quick Clickable Unlocked Milestones Bar */}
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
              className={`shrink-0 px-2.5 py-1 rounded-xl text-xs font-extrabold border transition flex items-center gap-1 cursor-pointer ${
                reachedThisLap
                  ? 'bg-amber-50 border-amber-400 text-slate-900 hover:bg-amber-100'
                  : unlocked
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                    : 'bg-stone-100 border-stone-200 text-slate-400 hover:text-slate-600'
              }`}
              title={unlocked ? `Ver ficha de ${ms.name}` : `Se desbloquea en el Km ${ms.km}`}
            >
              <span>{unlocked ? ms.icon : '🔒'}</span>
              <span>{ms.shortName}</span>
              <span className="opacity-70">{ms.km}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
