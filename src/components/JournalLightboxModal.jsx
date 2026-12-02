import React, { useEffect } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock,
  Leaf,
  Sparkles,
  Pin,
  Trash2,
  Quote,
} from 'lucide-react';
import AvatarSvg from './AvatarSvg';
import { ScallopShellSvg } from './CaminoIcons';
import { getJournalCategory, formatJournalDate, useJournalImageSrc } from './journalConfig';
import { formatNum } from '../utils/format';

export default function JournalLightboxModal({
  posts = [],
  activeIndex,
  userReactions = {},
  teacherUnlocked = false,
  onNavigate,
  onSelectProfile,
  onReact,
  onTogglePin,
  onDelete,
  onClose,
}) {
  const post = activeIndex !== null && activeIndex >= 0 ? posts[activeIndex] || null : null;
  const { src, loading } = useJournalImageSrc(post);

  useEffect(() => {
    if (!post) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && activeIndex > 0) onNavigate(activeIndex - 1);
      if (e.key === 'ArrowRight' && activeIndex < posts.length - 1) onNavigate(activeIndex + 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [post, activeIndex, posts.length, onClose, onNavigate]);

  if (!post) return null;

  const cat = getJournalCategory(post.category);
  const CatIcon = cat.Icon;
  const reactions = post.reactions || { camino: 0, eco: 0, inspira: 0 };
  const myReactions = userReactions[post.id] || {};
  const isCaminoActive = Boolean(myReactions.camino);
  const isEcoActive = Boolean(myReactions.eco);
  const isInspiraActive = Boolean(myReactions.inspira);

  return (
    <div
      className="fixed inset-0 z-[1000] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Left / Right Nav Buttons */}
      {activeIndex > 0 && (
        <button
          type="button"
          onClick={() => onNavigate(activeIndex - 1)}
          className="hidden md:flex fixed left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-slate-900 items-center justify-center shadow-xl transition cursor-pointer z-10"
          aria-label="Publicación anterior"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}
      {activeIndex < posts.length - 1 && (
        <button
          type="button"
          onClick={() => onNavigate(activeIndex + 1)}
          className="hidden md:flex fixed right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-slate-900 items-center justify-center shadow-xl transition cursor-pointer z-10"
          aria-label="Publicación siguiente"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-stone-200 overflow-hidden grid grid-cols-1 md:grid-cols-12 my-auto max-h-[88vh]">
        {/* Left: Visual / Photo Stage */}
        <div
          className={`md:col-span-7 flex items-center justify-center relative min-h-[260px] sm:min-h-[380px] ${
            src ? 'bg-slate-950' : `bg-gradient-to-br ${cat.cardBg} p-8`
          }`}
        >
          {loading ? (
            <div className="text-xs font-bold text-slate-400">Cargando fotografía...</div>
          ) : src ? (
            <img
              src={src}
              alt={post.caption || `Foto de ${post.displayAuthor || post.authorLabel}`}
              className="w-full h-full max-h-[60vh] md:max-h-[80vh] object-contain"
            />
          ) : (
            <div className="max-w-md text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-white/90 border border-stone-200 shadow-sm flex items-center justify-center mx-auto text-amber-600">
                <Quote className="w-7 h-7" />
              </div>
              <p className="font-display text-xl sm:text-2xl font-bold text-slate-800 leading-relaxed">
                «{post.caption}»
              </p>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-stone-200 text-xs font-extrabold text-slate-600">
                <CatIcon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </span>
            </div>
          )}

          {/* Close button on mobile top-right */}
          <button
            type="button"
            onClick={onClose}
            className="md:hidden absolute top-3 right-3 w-9 h-9 rounded-full bg-slate-950/70 text-white flex items-center justify-center cursor-pointer"
            aria-label="Cerrar publicación"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Right: Instagram-style Details Sidebar */}
        <div className="md:col-span-5 flex flex-col justify-between bg-[#FAF7F0] border-t md:border-t-0 md:border-l border-stone-200 max-h-[80vh]">
          {/* Clickable Author Header -> Opens Profile */}
          <div className="p-4 sm:p-5 border-b border-stone-200 bg-white flex items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (onSelectProfile && post.profileKey) {
                  onSelectProfile(post.profileKey);
                  onClose();
                }
              }}
              className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer"
              title="Ver el perfil de este alumno en el Diario"
            >
              <AvatarSvg
                avatarId={post.displayAvatar || post.avatarId}
                customConfig={post.displayAvatarConfig}
                customPhotoUrl={post.displayAvatarPhoto}
                size={42}
                className="shrink-0"
              />
              <div className="min-w-0">
                <p className="font-display text-sm sm:text-base font-bold text-slate-900 group-hover:text-emerald-700 transition truncate">
                  {post.displayAuthor || post.authorLabel}
                  {(post.displayClass || post.classNameLabel) && (
                    <span className="text-xs font-semibold text-slate-400 ml-1.5">
                      · {post.displayClass || post.classNameLabel}
                    </span>
                  )}
                </p>
                <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1 truncate">
                  <MapPin className="w-3 h-3 text-emerald-700 shrink-0" />
                  <span className="truncate">
                    {post.milestoneName} · Km {formatNum(post.kmAtPost || 0, 1)} (Vuelta{' '}
                    {post.lapAtPost || 1})
                  </span>
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="hidden md:flex w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-slate-600 items-center justify-center shrink-0 cursor-pointer"
              aria-label="Cerrar publicación"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Caption & Badges */}
          <div className="p-4 sm:p-5 flex-1 overflow-y-auto custom-scroll space-y-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-extrabold ${cat.badgeClass}`}
              >
                <CatIcon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </span>

              {post.pinned && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-extrabold">
                  <Pin className="w-3 h-3" />
                  <span>Destacado</span>
                </span>
              )}
            </div>

            {post.caption ? (
              <p className="text-sm font-semibold text-slate-800 leading-relaxed whitespace-pre-line">
                {post.caption}
              </p>
            ) : (
              <p className="text-xs font-semibold italic text-slate-400">
                Publicación fotográfica sin texto adicional.
              </p>
            )}

            <p className="text-[11px] font-bold text-slate-400 flex items-center gap-1 pt-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatJournalDate(post.createdAt)}</span>
            </p>
          </div>

          {/* Instagram-style Single-Toggle Reactions + Teacher Controls */}
          <div className="p-4 bg-white border-t border-stone-200 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onReact(post.id, 'camino')}
                aria-pressed={isCaminoActive}
                title={isCaminoActive ? 'Quitar Buen Camino' : 'Dar Buen Camino'}
                className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 transition active:scale-95 cursor-pointer ${
                  isCaminoActive
                    ? 'bg-amber-400 border-amber-500 text-slate-950 shadow-2xs'
                    : 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-950'
                }`}
              >
                <ScallopShellSvg
                  size={15}
                  color={isCaminoActive ? '#FFFFFF' : '#F4B915'}
                  stroke="#78350F"
                />
                <span>Buen Camino</span>
                {reactions.camino > 0 && (
                  <span className={isCaminoActive ? 'text-slate-950' : 'text-amber-700'}>
                    {reactions.camino}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onReact(post.id, 'eco')}
                aria-pressed={isEcoActive}
                title={isEcoActive ? 'Quitar Eco-acción' : 'Reconocer Eco-acción'}
                className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 transition active:scale-95 cursor-pointer ${
                  isEcoActive
                    ? 'bg-emerald-600 border-emerald-700 text-white shadow-2xs'
                    : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-950'
                }`}
              >
                <Leaf className={`w-3.5 h-3.5 ${isEcoActive ? 'text-amber-200' : 'text-emerald-600'}`} />
                <span>Eco-acción</span>
                {reactions.eco > 0 && (
                  <span className={isEcoActive ? 'text-emerald-100' : 'text-emerald-700'}>
                    {reactions.eco}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onReact(post.id, 'inspira')}
                aria-pressed={isInspiraActive}
                title={isInspiraActive ? 'Quitar Inspira' : 'Marcar como inspirador'}
                className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 transition active:scale-95 cursor-pointer ${
                  isInspiraActive
                    ? 'bg-sky-600 border-sky-700 text-white shadow-2xs'
                    : 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-950'
                }`}
              >
                <Sparkles className={`w-3.5 h-3.5 ${isInspiraActive ? 'text-amber-200' : 'text-sky-600'}`} />
                <span>Inspira</span>
                {reactions.inspira > 0 && (
                  <span className={isInspiraActive ? 'text-sky-100' : 'text-sky-700'}>
                    {reactions.inspira}
                  </span>
                )}
              </button>
            </div>

            {teacherUnlocked && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => onTogglePin(post.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 border transition cursor-pointer ${
                    post.pinned
                      ? 'bg-amber-400 border-amber-500 text-slate-950'
                      : 'bg-stone-100 hover:bg-stone-200 border-stone-200 text-slate-700'
                  }`}
                >
                  <Pin className="w-3.5 h-3.5" />
                  <span>{post.pinned ? 'Quitar destacado' : 'Destacar'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onDelete(post.id);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Borrar</span>
                </button>
              </div>
            )}

            {/* Mobile prev/next footer */}
            {posts.length > 1 && (
              <div className="flex md:hidden items-center justify-between pt-2 border-t border-stone-100 text-xs font-extrabold text-slate-500">
                <button
                  type="button"
                  disabled={activeIndex <= 0}
                  onClick={() => onNavigate(activeIndex - 1)}
                  className="px-3 py-1.5 rounded-xl bg-stone-100 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Anterior</span>
                </button>
                <span>
                  {activeIndex + 1} / {posts.length}
                </span>
                <button
                  type="button"
                  disabled={activeIndex >= posts.length - 1}
                  onClick={() => onNavigate(activeIndex + 1)}
                  className="px-3 py-1.5 rounded-xl bg-stone-100 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Siguiente</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
