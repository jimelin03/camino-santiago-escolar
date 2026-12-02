import React, { useState, useMemo } from 'react';
import {
  Camera,
  LayoutGrid,
  Grid3X3,
  Rows3,
  MapPin,
  Clock,
  Pin,
  Trash2,
  Leaf,
  Sparkles,
  ShieldCheck,
  Quote,
  Eye,
  Plus,
  ArrowLeft,
  Lock,
  Palette,
} from 'lucide-react';
import AvatarSvg from './AvatarSvg';
import { ScallopShellSvg } from './CaminoIcons';
import {
  JOURNAL_CATEGORIES,
  getJournalCategory,
  formatJournalDate,
  useJournalImageSrc,
} from './journalConfig';
import { formatNum } from '../utils/format';

function JournalFeedCard({
  post,
  userPostReactions = {},
  teacherUnlocked,
  onSelectProfile,
  onOpenLightbox,
  onReact,
  onTogglePin,
  onDelete,
}) {
  const { src, loading } = useJournalImageSrc(post);
  const cat = getJournalCategory(post.category);
  const CatIcon = cat.Icon;
  const reactions = post.reactions || { camino: 0, eco: 0, inspira: 0 };

  const isCaminoActive = Boolean(userPostReactions.camino);
  const isEcoActive = Boolean(userPostReactions.eco);
  const isInspiraActive = Boolean(userPostReactions.inspira);

  return (
    <article
      className={`bg-white rounded-3xl border overflow-hidden shadow-2xs hover:shadow-md transition flex flex-col ${
        post.pinned ? 'border-amber-300' : 'border-stone-200/90'
      }`}
    >
      {/* Instagram-style Card Header (clicking avatar/name opens that student's profile!) */}
      <div className="px-4 py-3 flex items-center justify-between gap-2 border-b border-stone-100">
        <button
          type="button"
          onClick={() => onSelectProfile(post.profileKey)}
          className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer"
          title={`Ver perfil de ${post.displayAuthor} en el Diario`}
        >
          <AvatarSvg
            avatarId={post.displayAvatar}
            customConfig={post.displayAvatarConfig}
            customPhotoUrl={post.displayAvatarPhoto}
            size={38}
            className="shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="font-display text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition truncate">
                {post.displayAuthor}
              </p>
              {post.pinned && (
                <span
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold shrink-0"
                  title="Publicación destacada del Camino"
                >
                  <Pin className="w-2.5 h-2.5" />
                  <span>Destacado</span>
                </span>
              )}
            </div>
            <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1 truncate">
              <MapPin className="w-3 h-3 text-emerald-700 shrink-0" />
              <span className="truncate">
                {post.displayClass ? `${post.displayClass} · ` : ''}
                {post.milestoneName} (Km {formatNum(post.kmAtPost || 0, 1)})
              </span>
            </p>
          </div>
        </button>

        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-extrabold shrink-0 ${cat.badgeClass}`}
        >
          <CatIcon className="w-3 h-3" />
          <span className="hidden sm:inline">{cat.label}</span>
        </span>
      </div>

      {/* Media Area (Photo or Editorial Written Card) */}
      <button
        type="button"
        onClick={onOpenLightbox}
        className="group relative block w-full text-left cursor-pointer focus:outline-none"
        aria-label={`Ver publicación completa de ${post.displayAuthor}`}
      >
        {loading ? (
          <div className="aspect-[4/3] bg-stone-100 flex items-center justify-center text-xs font-bold text-slate-400">
            Cargando foto...
          </div>
        ) : src ? (
          <div className="aspect-[4/3] bg-stone-100 overflow-hidden relative">
            <img
              src={src}
              alt={post.caption || `Foto del diario de ${post.displayAuthor}`}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300"
            />
            <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-slate-950/65 text-white text-[10px] font-extrabold inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
              <Eye className="w-3 h-3" />
              <span>Ampliar</span>
            </span>
          </div>
        ) : (
          <div
            className={`aspect-[4/3] bg-gradient-to-br ${cat.cardBg} p-6 flex flex-col items-center justify-center text-center relative overflow-hidden`}
          >
            <div className="w-10 h-10 rounded-2xl bg-white/90 border border-stone-200/80 shadow-2xs flex items-center justify-center text-amber-600 mb-3">
              <Quote className="w-5 h-5" />
            </div>
            <p className="font-display text-base sm:text-lg font-bold text-slate-800 leading-snug line-clamp-5">
              «{post.caption}»
            </p>
          </div>
        )}
      </button>

      {/* Caption & Instagram-style Single-Toggle Reactions */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        {src && post.caption && (
          <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed line-clamp-4">
            <strong className="text-slate-900 mr-1.5">{post.displayAuthor}</strong>
            {post.caption}
          </p>
        )}

        <div className="space-y-2.5 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onReact(post.id, 'camino')}
              aria-pressed={isCaminoActive}
              title={isCaminoActive ? 'Quitar Buen Camino' : 'Dar Buen Camino'}
              className={`px-2.5 py-1 rounded-xl border text-[11px] font-extrabold inline-flex items-center gap-1 transition active:scale-95 cursor-pointer ${
                isCaminoActive
                  ? 'bg-amber-400 border-amber-500 text-slate-950 shadow-2xs'
                  : 'bg-amber-50/90 hover:bg-amber-100 border-amber-200/90 text-amber-950'
              }`}
            >
              <ScallopShellSvg
                size={14}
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
              title={isEcoActive ? 'Quitar Eco' : 'Reconocer eco-acción'}
              className={`px-2.5 py-1 rounded-xl border text-[11px] font-extrabold inline-flex items-center gap-1 transition active:scale-95 cursor-pointer ${
                isEcoActive
                  ? 'bg-emerald-600 border-emerald-700 text-white shadow-2xs'
                  : 'bg-emerald-50/90 hover:bg-emerald-100 border-emerald-200/90 text-emerald-950'
              }`}
            >
              <Leaf className={`w-3 h-3 ${isEcoActive ? 'text-amber-200' : 'text-emerald-600'}`} />
              <span>Eco</span>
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
              className={`px-2.5 py-1 rounded-xl border text-[11px] font-extrabold inline-flex items-center gap-1 transition active:scale-95 cursor-pointer ${
                isInspiraActive
                  ? 'bg-sky-600 border-sky-700 text-white shadow-2xs'
                  : 'bg-sky-50/90 hover:bg-sky-100 border-sky-200/90 text-sky-950'
              }`}
            >
              <Sparkles className={`w-3 h-3 ${isInspiraActive ? 'text-amber-200' : 'text-sky-600'}`} />
              <span>Inspira</span>
              {reactions.inspira > 0 && (
                <span className={isInspiraActive ? 'text-sky-100' : 'text-sky-700'}>
                  {reactions.inspira}
                </span>
              )}
            </button>
          </div>

          {/* Timestamp + Teacher-only Pin / Delete */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
            <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{formatJournalDate(post.createdAt)}</span>
            </span>

            {teacherUnlocked && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onTogglePin(post.id)}
                  className={`p-1.5 rounded-lg transition cursor-pointer ${
                    post.pinned
                      ? 'bg-amber-200 text-amber-950'
                      : 'text-slate-400 hover:bg-stone-100 hover:text-slate-700'
                  }`}
                  title={post.pinned ? 'Quitar destacado' : 'Destacar arriba'}
                  aria-label={post.pinned ? 'Quitar destacado' : 'Destacar arriba'}
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(post.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                  title="Borrar publicación"
                  aria-label="Borrar publicación"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

function JournalGridTile({ post, onOpenLightbox }) {
  const { src, loading } = useJournalImageSrc(post);
  const cat = getJournalCategory(post.category);
  const CatIcon = cat.Icon;

  return (
    <button
      type="button"
      onClick={onOpenLightbox}
      className="group relative aspect-square rounded-2xl overflow-hidden border border-stone-200 text-left cursor-pointer shadow-2xs hover:shadow-md transition"
      aria-label={`Abrir publicación de ${post.displayAuthor}`}
    >
      {loading ? (
        <div className="w-full h-full bg-stone-100 flex items-center justify-center text-[11px] font-bold text-slate-400">
          Cargando...
        </div>
      ) : src ? (
        <img
          src={src}
          alt={post.caption || post.displayAuthor}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
      ) : (
        <div
          className={`w-full h-full bg-gradient-to-br ${cat.cardBg} p-4 flex flex-col justify-between`}
        >
          <span
            className={`self-start inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${cat.badgeClass}`}
          >
            <CatIcon className="w-3 h-3" />
            <span>{cat.label}</span>
          </span>
          <p className="font-display text-xs sm:text-sm font-bold text-slate-800 line-clamp-4">
            «{post.caption}»
          </p>
          <span className="text-[10px] font-extrabold text-slate-500 truncate">
            {post.displayAuthor}
          </span>
        </div>
      )}

      {/* Top badges */}
      <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1 pointer-events-none">
        {post.pinned ? (
          <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black inline-flex items-center gap-0.5 shadow">
            <Pin className="w-2.5 h-2.5" />
            <span>Destacado</span>
          </span>
        ) : (
          <span />
        )}

        {src && (
          <span className="w-7 h-7 rounded-full bg-slate-950/60 text-white flex items-center justify-center backdrop-blur-xs">
            <CatIcon className="w-3.5 h-3.5" />
          </span>
        )}
      </div>

      {/* Hover caption overlay */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-3 pt-8 opacity-0 group-hover:opacity-100 transition flex flex-col justify-end">
        <p className="text-xs font-extrabold text-white truncate">{post.displayAuthor}</p>
        {post.caption && (
          <p className="text-[11px] font-semibold text-white/85 line-clamp-2 mt-0.5">
            {post.caption}
          </p>
        )}
      </div>
    </button>
  );
}

export default function CaminoJournalSection({
  posts = [],
  students = [],
  classes = [],
  userReactions = {},
  selectedProfileKey = 'all',
  onSelectProfile,
  teacherUnlocked = false,
  onOpenComposer,
  onOpenCustomizer,
  onOpenLightbox,
  onReact,
  onTogglePin,
  onDelete,
  onLoadSamplePosts,
}) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [layoutMode, setLayoutMode] = useState('feed'); // 'feed' | 'grid'

  const studentMap = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);
  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);

  // Enrich each post with live student/class profile info
  const enrichedPosts = useMemo(() => {
    return posts
      .filter((p) => p.approved !== false)
      .map((p) => {
        const liveStudent = p.studentId ? studentMap.get(p.studentId) : null;
        const liveClass = liveStudent ? classMap.get(liveStudent.classId) : null;
        const displayAuthor = liveStudent ? liveStudent.name : p.authorLabel || 'Peregrinos del cole';
        const displayClass = liveClass ? liveClass.name : p.classNameLabel || '';
        const displayAvatar = liveStudent ? liveStudent.avatarId : p.avatarId || 'minty';
        const displayAvatarConfig = liveStudent?.customAvatarConfig || null;
        const displayAvatarPhoto = liveStudent?.customAvatarDataUrl || null;
        const profileKey = p.studentId ? `stu:${p.studentId}` : `grp:${displayAuthor.toLowerCase()}`;

        return {
          ...p,
          displayAuthor,
          displayClass,
          displayAvatar,
          displayAvatarConfig,
          displayAvatarPhoto,
          profileKey,
        };
      });
  }, [posts, studentMap, classMap]);

  // Build Instagram-style profile list (all profiles that have at least 1 published post)
  const profiles = useMemo(() => {
    const map = new Map();
    enrichedPosts.forEach((p) => {
      const existing = map.get(p.profileKey);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(p.profileKey, {
          key: p.profileKey,
          studentId: p.studentId || null,
          name: p.displayAuthor,
          className: p.displayClass,
          avatarId: p.displayAvatar,
          avatarConfig: p.displayAvatarConfig,
          avatarPhoto: p.displayAvatarPhoto,
          count: 1,
        });
      }
    });
    return Array.from(map.values());
  }, [enrichedPosts]);

  const activeProfile = useMemo(
    () => (selectedProfileKey === 'all' ? null : profiles.find((pr) => pr.key === selectedProfileKey) || null),
    [selectedProfileKey, profiles]
  );

  const visiblePosts = useMemo(() => {
    const filtered = enrichedPosts.filter((p) => {
      if (activeProfile && p.profileKey !== activeProfile.key) return false;
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      return true;
    });

    // Always pinned first, then newest chronological (zero popularity sorting!)
    return [...filtered].sort((a, b) => {
      if (Boolean(b.pinned) !== Boolean(a.pinned)) return b.pinned ? 1 : -1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [enrichedPosts, activeProfile, selectedCategory]);

  return (
    <section
      id="diario-camino"
      className="bg-white/95 rounded-3xl p-4 sm:p-6 shadow-sm border border-stone-200/80 space-y-4 scroll-mt-24"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className="w-11 h-11 rounded-2xl text-white flex items-center justify-center shadow-sm shrink-0"
            style={{ backgroundColor: 'var(--school-primary)' }}
          >
            <Camera className="w-5 h-5 text-amber-300" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                Diario del Camino
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-200 text-amber-950 text-[11px] font-extrabold">
                Perfiles y publicaciones · {enrichedPosts.length}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-0.5">
              {teacherUnlocked
                ? 'Publica aquí los escritos y fotos que te entreguen los alumnos directamente en sus perfiles.'
                : 'Explora los perfiles del alumnado con sus escritos, fotos del recorrido y acciones de reciclaje.'}
            </p>
          </div>
        </div>

        {/* Layout Switcher + Student Pilgrim Customizer + Teacher-ONLY Publish CTA */}
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0">
          <div className="inline-flex items-center p-1 rounded-2xl bg-stone-100 border border-stone-200">
            <button
              type="button"
              onClick={() => setLayoutMode('feed')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer ${
                layoutMode === 'feed'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Vista Muro (tarjetas con texto)"
            >
              <Rows3 className="w-3.5 h-3.5" />
              <span>Muro</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('grid')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer ${
                layoutMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Vista Cuadrícula (galería de fotos)"
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>Cuadrícula</span>
            </button>
          </div>

          {onOpenCustomizer && students.length > 0 && (
            <button
              type="button"
              onClick={() => onOpenCustomizer(activeProfile?.studentId || null)}
              className="px-3.5 py-2.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-950 font-black text-xs sm:text-sm flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
              title="Diseña tu peregrino o sube tu propio dibujo o foto"
            >
              <Palette className="w-4 h-4 text-emerald-700" />
              <span>Personalizar mi peregrino</span>
            </button>
          )}

          {teacherUnlocked && (
            <button
              type="button"
              onClick={() => onOpenComposer(activeProfile?.studentId || null)}
              className="px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow-md flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>
                {activeProfile ? `Publicar en ${activeProfile.name}` : 'Publicar en un perfil'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Instagram-Style Circular Student Profiles Bar */}
      {(profiles.length > 0 || teacherUnlocked) && (
        <div className="bg-[#FAF7F0] rounded-2xl px-3.5 py-3 border border-stone-200/80">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              Perfiles del Diario ({profiles.length})
            </span>
            {!teacherUnlocked && (
              <span className="text-[11px] font-bold text-slate-400 inline-flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>Publicación gestionada por el profesorado</span>
              </span>
            )}
          </div>

          <div className="flex items-start gap-3 overflow-x-auto pb-1 custom-scroll">
            {/* "Todos" Circle */}
            <button
              type="button"
              onClick={() => onSelectProfile('all')}
              className="flex flex-col items-center gap-1.5 shrink-0 w-[68px] group cursor-pointer"
            >
              <div
                className={`w-14 h-14 rounded-full p-[2.5px] transition ${
                  !activeProfile
                    ? 'bg-gradient-to-tr from-emerald-600 via-amber-400 to-emerald-500 shadow-sm'
                    : 'bg-stone-300 group-hover:bg-stone-400'
                }`}
              >
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                  <ScallopShellSvg size={28} color="#F4B915" stroke="#15402E" />
                </div>
              </div>
              <span
                className={`text-[11px] font-extrabold truncate max-w-full ${
                  !activeProfile ? 'text-emerald-800' : 'text-slate-600'
                }`}
              >
                Todos
              </span>
            </button>

            {/* Student / Group Profile Circles */}
            {profiles.map((prof) => {
              const isSelected = activeProfile?.key === prof.key;
              return (
                <button
                  key={prof.key}
                  type="button"
                  onClick={() => onSelectProfile(prof.key)}
                  className="flex flex-col items-center gap-1.5 shrink-0 w-[68px] group cursor-pointer"
                  title={`Ver perfil de ${prof.name}${prof.className ? ` (${prof.className})` : ''}`}
                >
                  <div className="relative">
                    <div
                      className={`w-14 h-14 rounded-full p-[2.5px] transition ${
                        isSelected
                          ? 'bg-gradient-to-tr from-amber-400 via-emerald-500 to-amber-500 shadow-md scale-105'
                          : 'bg-gradient-to-tr from-amber-300/80 to-emerald-400/70 opacity-85 group-hover:opacity-100'
                      }`}
                    >
                      <div className="w-full h-full rounded-full bg-white p-0.5 flex items-center justify-center overflow-hidden">
                        <AvatarSvg
                          avatarId={prof.avatarId}
                          customConfig={prof.avatarConfig}
                          customPhotoUrl={prof.avatarPhoto}
                          size={48}
                        />
                      </div>
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-full bg-slate-900 text-amber-300 text-[10px] font-black flex items-center justify-center border-2 border-[#FAF7F0]">
                      {prof.count}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-extrabold truncate max-w-full ${
                      isSelected ? 'text-emerald-800' : 'text-slate-700'
                    }`}
                  >
                    {prof.name}
                  </span>
                </button>
              );
            })}

            {/* Teacher-only quick "+ Nuevo perfil / post" circle */}
            {teacherUnlocked && (
              <button
                type="button"
                onClick={() => onOpenComposer(null)}
                className="flex flex-col items-center gap-1.5 shrink-0 w-[68px] group cursor-pointer"
                title="Publicar escrito o foto en cualquier alumno"
              >
                <div className="w-14 h-14 rounded-full border-2 border-dashed border-emerald-500 bg-emerald-50 group-hover:bg-emerald-100 flex items-center justify-center text-emerald-700 transition">
                  <Plus className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-extrabold text-emerald-800 truncate max-w-full">
                  Publicar
                </span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Instagram-style Individual Profile Header Card (NO km/scores/rankings!) */}
      {activeProfile && (
        <div className="rounded-3xl bg-gradient-to-r from-[#FAF7F0] via-white to-emerald-50/70 border border-stone-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full p-[3px] bg-gradient-to-tr from-amber-400 via-emerald-500 to-amber-500 shadow-sm shrink-0">
              <div className="w-full h-full rounded-full bg-white p-0.5 flex items-center justify-center overflow-hidden">
                <AvatarSvg
                  avatarId={activeProfile.avatarId}
                  customConfig={activeProfile.avatarConfig}
                  customPhotoUrl={activeProfile.avatarPhoto}
                  size={62}
                />
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                Perfil del Diario del Camino
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-tight truncate">
                {activeProfile.name}
              </h3>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-xs font-bold text-slate-600">
                {activeProfile.className && (
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-stone-200 text-slate-700">
                    {activeProfile.className}
                  </span>
                )}
                <span className="text-slate-500">
                  {activeProfile.count}{' '}
                  {activeProfile.count === 1 ? 'publicación' : 'publicaciones'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeProfile.studentId && onOpenCustomizer && (
              <button
                type="button"
                onClick={() => onOpenCustomizer(activeProfile.studentId)}
                className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-950 text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <Palette className="w-3.5 h-3.5 text-emerald-700" />
                <span>Personalizar peregrino</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onSelectProfile('all')}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-slate-700 text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ver todo el muro</span>
            </button>

            {teacherUnlocked && (
              <button
                type="button"
                onClick={() => onOpenComposer(activeProfile.studentId || null)}
                className="px-4 py-2 rounded-xl text-white text-xs font-black inline-flex items-center gap-1.5 shadow-sm transition hover:brightness-110 cursor-pointer"
                style={{ backgroundColor: 'var(--school-primary)' }}
              >
                <Plus className="w-3.5 h-3.5 text-amber-300" />
                <span>Añadir al perfil de {activeProfile.name}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scroll">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`shrink-0 px-3.5 py-1.5 rounded-full border text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
              : 'bg-[#FAF7F0] text-slate-700 border-stone-200 hover:border-stone-300'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>Todo</span>
        </button>

        {JOURNAL_CATEGORIES.map((cat) => {
          const Icon = cat.Icon;
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full border text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer ${
                active
                  ? `${cat.activeClass} shadow-2xs`
                  : 'bg-[#FAF7F0] text-slate-700 border-stone-200 hover:border-stone-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Teacher Info Ribbon (only inside Área Docente) */}
      {teacherUnlocked && (
        <div className="p-3 sm:px-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex items-center gap-2.5 text-xs font-bold text-emerald-950">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>
            <strong>Modo edición docente activo:</strong> los alumnos no tienen acceso a publicar ni editar; solo tú puedes subir sus escritos y fotos a sus perfiles, destacarlos o borrarlos.
          </span>
        </div>
      )}

      {/* Posts Feed / Grid or Empty State */}
      {visiblePosts.length === 0 ? (
        <div className="rounded-3xl bg-[#FAF7F0] border-2 border-dashed border-stone-200 p-7 sm:p-10 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <Camera className="w-7 h-7" />
          </div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
            {selectedCategory === 'all' && !activeProfile
              ? 'El Diario del Camino está listo para estrenarse'
              : 'Aún no hay publicaciones con este filtro'}
          </h3>
          <p className="text-xs sm:text-sm font-semibold text-slate-500 max-w-md mx-auto">
            {teacherUnlocked
              ? 'Cuando tus alumnos te entreguen sus escritos o fotos del recorrido y reciclaje, publícalos directamente en el perfil de cada uno desde aquí.'
              : 'Tu profesor irá publicando aquí los escritos y fotografías del recorrido y reciclaje en el perfil de cada alumno.'}
          </p>

          {teacherUnlocked && (
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenComposer(activeProfile?.studentId || null)}
                className="px-5 py-2.5 rounded-2xl text-white font-black text-xs sm:text-sm shadow-md inline-flex items-center gap-1.5 transition hover:brightness-110 cursor-pointer"
                style={{ backgroundColor: 'var(--school-primary)' }}
              >
                <Camera className="w-4 h-4 text-amber-300" />
                <span>Publicar primera entrada</span>
              </button>

              {enrichedPosts.length === 0 && onLoadSamplePosts && (
                <button
                  type="button"
                  onClick={onLoadSamplePosts}
                  className="px-4 py-2.5 rounded-2xl bg-white hover:bg-stone-100 border border-stone-300 text-slate-700 font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Cargar 3 ejemplos para probar</span>
                </button>
              )}
            </div>
          )}
        </div>
      ) : layoutMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          {visiblePosts.map((post, idx) => (
            <JournalGridTile
              key={post.id}
              post={post}
              onOpenLightbox={() => onOpenLightbox(visiblePosts, idx)}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visiblePosts.map((post, idx) => (
            <JournalFeedCard
              key={post.id}
              post={post}
              userPostReactions={userReactions[post.id] || {}}
              teacherUnlocked={teacherUnlocked}
              onSelectProfile={onSelectProfile}
              onOpenLightbox={() => onOpenLightbox(visiblePosts, idx)}
              onReact={onReact}
              onTogglePin={onTogglePin}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </section>
  );
}
