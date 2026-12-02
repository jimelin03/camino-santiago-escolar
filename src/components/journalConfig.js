import { useState, useEffect } from 'react';
import { Footprints, Recycle, Trees, BookOpen } from 'lucide-react';
import { getJournalPhoto, getSampleArtworkByKey } from '../utils/journalMedia';

export const JOURNAL_CATEGORIES = [
  {
    id: 'recorrido',
    label: 'Recorrido',
    shortHint: 'Fotos y notas del trayecto andando, en bici o patín',
    Icon: Footprints,
    badgeClass: 'bg-sky-50 text-sky-900 border-sky-200',
    activeClass: 'bg-sky-600 text-white border-sky-600',
    accentColor: '#0284C7',
    cardBg: 'from-sky-50 via-[#FAF7F0] to-emerald-50',
  },
  {
    id: 'reciclaje',
    label: 'Reciclaje',
    shortHint: 'Separar residuos, patio limpio y reutilización',
    Icon: Recycle,
    badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    activeClass: 'bg-emerald-600 text-white border-emerald-600',
    accentColor: '#059669',
    cardBg: 'from-emerald-50 via-[#FAF7F0] to-lime-50',
  },
  {
    id: 'naturaleza',
    label: 'Naturaleza',
    shortHint: 'Árboles, paisajes, estaciones y fauna del entorno',
    Icon: Trees,
    badgeClass: 'bg-lime-50 text-lime-900 border-lime-200',
    activeClass: 'bg-lime-700 text-white border-lime-700',
    accentColor: '#4D7C0F',
    cardBg: 'from-lime-50 via-[#FAF7F0] to-amber-50',
  },
  {
    id: 'valores',
    label: 'Diario y Valores',
    shortHint: 'Reflexiones, dibujos, retos y mensajes de equipo',
    Icon: BookOpen,
    badgeClass: 'bg-amber-50 text-amber-950 border-amber-200',
    activeClass: 'bg-amber-500 text-slate-950 border-amber-500',
    accentColor: '#D97706',
    cardBg: 'from-amber-50 via-[#FAF7F0] to-orange-50',
  },
];

export function getJournalCategory(id) {
  return JOURNAL_CATEGORIES.find((c) => c.id === id) || JOURNAL_CATEGORIES[0];
}

export function formatJournalDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const diffMs = Date.now() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Ahora mismo';
  if (diffMin < 60) return `Hace ${diffMin} min`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `Hace ${diffHr} h`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays === 1) return 'Ayer';
  if (diffDays < 7) return `Hace ${diffDays} días`;
  return d.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Resolves a journal post's image asynchronously from IndexedDB (or returns
 * an instant offline vector artwork for demo pilot posts).
 */
export function useJournalImageSrc(post) {
  const sampleSrc = post?.sampleArtKey ? getSampleArtworkByKey(post.sampleArtKey) : null;
  const [src, setSrc] = useState(sampleSrc);
  const [loading, setLoading] = useState(Boolean(post?.photoId && !sampleSrc));

  useEffect(() => {
    let active = true;
    if (sampleSrc) {
      setSrc(sampleSrc);
      setLoading(false);
      return () => {
        active = false;
      };
    }

    if (!post?.photoId) {
      setSrc(null);
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    getJournalPhoto(post.photoId).then((dataUrl) => {
      if (!active) return;
      setSrc(dataUrl);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [post?.photoId, sampleSrc]);

  return { src, loading };
}
