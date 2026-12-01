import React, { useState, useMemo } from 'react';
import {
  Users,
  UserPlus,
  CheckSquare,
  Square,
  PlusCircle,
  Sparkles,
  IdCard,
  Search,
  X,
} from 'lucide-react';
import AvatarSvg from './AvatarSvg';
import { formatNum } from '../utils/format';
import { TRANSPORTS } from '../data/avatars';

export default function ClassroomDojo({
  classes,
  students,
  studentStats,
  classStats,
  cooperativeOnlyDisplay,
  recentlyPoppedIds,
  onOpenAwardForStudents,
  onOpenStudentProfile,
  onOpenManageRoster,
}) {
  const [activeClassId, setActiveClassId] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [multiSelectMode, setMultiSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const visibleStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      if (activeClassId !== 'all' && s.classId !== activeClassId) return false;
      if (q && !s.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [students, activeClassId, searchQuery]);

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);

  const toggleSelectStudent = (studentId) => {
    setSelectedIds((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId]
    );
  };

  const handleCardClick = (student) => {
    if (multiSelectMode) {
      toggleSelectStudent(student.id);
    } else {
      onOpenAwardForStudents([student], student.classId);
    }
  };

  const handleSelectAllVisible = () => {
    setMultiSelectMode(true);
    const allIds = visibleStudents.map((s) => s.id);
    setSelectedIds(allIds);
  };

  const handleAwardSelected = () => {
    const chosen = students.filter((s) => selectedIds.includes(s.id));
    if (chosen.length === 0) return;
    const singleClass = activeClassId !== 'all' ? activeClassId : chosen[0]?.classId || null;
    onOpenAwardForStudents(chosen, singleClass);
    setSelectedIds([]);
    setMultiSelectMode(false);
  };

  const getFavoriteTransportEmoji = (stats) => {
    if (!stats || stats.km <= 0) return null;
    const bt = stats.byTransport || {};
    let best = 'andando';
    if ((bt.bici || 0) > (bt[best] || 0)) best = 'bici';
    if ((bt.patin || 0) > (bt[best] || 0)) best = 'patin';
    return TRANSPORTS.find((t) => t.id === best)?.emoji || '🚶';
  };

  return (
    <section className="bg-white/95 rounded-3xl p-5 sm:p-6 shadow-sm border border-stone-200/80 space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-6 h-6" style={{ color: 'var(--school-primary)' }} />
              <span>Clases y Alumnado · ¿Quién camina hoy?</span>
            </h2>
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-extrabold border border-emerald-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Enfoque 100 % cooperativo
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-semibold mt-0.5">
            {multiSelectMode
              ? 'Marca con un clic a los alumnos que participan hoy y pulsa «Sumar km a seleccionados».'
              : 'Toca un avatar para sumar pasos, pulsa su icono 🪪 para abrir su Credencial o activa «Varios alumnos».'}
          </p>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMultiSelectMode((m) => !m);
              if (multiSelectMode) setSelectedIds([]);
            }}
            className={`px-3.5 py-2 rounded-xl font-extrabold text-xs sm:text-sm flex items-center gap-1.5 border-2 transition cursor-pointer ${
              multiSelectMode
                ? 'bg-amber-400 border-amber-500 text-slate-950 shadow'
                : 'bg-[#FAF7F0] border-stone-200 text-slate-700 hover:border-amber-400'
            }`}
          >
            {multiSelectMode ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
            <span>{multiSelectMode ? 'Modo varios activo' : 'Varios alumnos'}</span>
          </button>

          <button
            type="button"
            onClick={handleSelectAllVisible}
            disabled={visibleStudents.length === 0}
            className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 font-extrabold text-xs sm:text-sm transition cursor-pointer disabled:opacity-40"
          >
            Toda la clase ({visibleStudents.length})
          </button>

          <button
            type="button"
            onClick={() => onOpenManageRoster(activeClassId === 'all' ? classes[0]?.id : activeClassId)}
            className="px-3.5 py-2 rounded-xl text-white font-extrabold text-xs sm:text-sm flex items-center gap-1.5 shadow transition cursor-pointer"
            style={{ backgroundColor: 'var(--school-primary)' }}
          >
            <UserPlus className="w-4 h-4" />
            <span>Gestionar clases</span>
          </button>
        </div>
      </div>

      {/* Class Tabs + Quick Search (essential for 25+ student classrooms) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scroll flex-1 min-w-0">
          <button
            type="button"
            onClick={() => {
              setActiveClassId('all');
              setSelectedIds([]);
            }}
            className={`shrink-0 px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border-2 transition cursor-pointer flex items-center gap-1.5 ${
              activeClassId === 'all'
                ? 'text-white border-transparent shadow-sm'
                : 'bg-[#FAF7F0] border-stone-200 text-slate-600 hover:bg-stone-100'
            }`}
            style={activeClassId === 'all' ? { backgroundColor: 'var(--school-primary)' } : undefined}
          >
            <span>🏫 Todo el colegio</span>
            <span className="px-1.5 py-0.5 rounded-full bg-black/15 text-[11px]">
              {students.length}
            </span>
          </button>

          {classes.map((cls) => {
            const isActive = activeClassId === cls.id;
            const count = students.filter((s) => s.classId === cls.id).length;
            const clsKm = classStats[cls.id]?.km || 0;
            return (
              <button
                key={cls.id}
                type="button"
                onClick={() => {
                  setActiveClassId(cls.id);
                  setSelectedIds([]);
                }}
                className={`shrink-0 px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border-2 transition cursor-pointer flex items-center gap-2 ${
                  isActive
                    ? 'text-white border-transparent shadow-sm'
                    : 'bg-white border-stone-200 text-slate-700 hover:border-stone-300'
                }`}
                style={isActive ? { backgroundColor: cls.color || 'var(--school-primary)' } : undefined}
              >
                <span>{cls.icon || '🎒'}</span>
                <span>{cls.name}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] font-black ${
                    isActive ? 'bg-white/20 text-white' : 'bg-stone-100 text-slate-600'
                  }`}
                >
                  {count}
                </span>
                {!cooperativeOnlyDisplay && clsKm > 0 && (
                  <span
                    className={`text-[11px] font-bold ${
                      isActive ? 'text-amber-200' : 'text-emerald-700'
                    }`}
                  >
                    · {formatNum(clsKm, 1)} km
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {students.length > 8 && (
          <div className="relative w-full sm:w-52 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar alumno/a..."
              className="w-full pl-9 pr-8 py-2 rounded-2xl border-2 border-stone-200 bg-[#FAF7F0] focus:bg-white focus:border-emerald-600 focus:outline-none text-xs sm:text-sm font-bold text-slate-800"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Multi-Select Floating Action Banner */}
      {multiSelectMode && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-300 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 font-black flex items-center justify-center text-base">
              {selectedIds.length}
            </span>
            <div>
              <p className="font-extrabold text-sm text-slate-900">
                {selectedIds.length === 0
                  ? 'Toca los avatares de los alumnos que han participado hoy'
                  : selectedIds.length === 1
                    ? '1 alumno seleccionado listo para sumar kilómetros'
                    : `${selectedIds.length} alumnos seleccionados listos para sumar juntos`}
              </p>
              <p className="text-xs font-semibold text-amber-800">
                Suma en bloque: ej. 12 alumnos × 1 km = +12 km de golpe para el Camino.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={handleAwardSelected}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md flex items-center gap-1.5 transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Sumar km a los {selectedIds.length}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSelectedIds([]);
                setMultiSelectMode(false);
              }}
              className="p-2 rounded-xl bg-white border border-amber-300 text-slate-600 hover:bg-amber-100 transition cursor-pointer"
              title="Cancelar selección múltiple"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ClassDojo Student Profile Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5">
        {visibleStudents.map((student) => {
          const stats = studentStats[student.id] || { km: 0, trips: 0 };
          const isSelected = selectedIds.includes(student.id);
          const isPopped = recentlyPoppedIds.includes(student.id);
          const cls = classMap.get(student.classId);
          const favEmoji = getFavoriteTransportEmoji(stats);

          return (
            <div
              key={student.id}
              onClick={() => handleCardClick(student)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleCardClick(student);
                }
              }}
              className={`group relative rounded-3xl p-3.5 border-2 transition-all duration-200 flex flex-col items-center text-center cursor-pointer select-none ${
                isSelected
                  ? 'border-amber-400 bg-amber-50/75 shadow-md -translate-y-0.5 ring-2 ring-amber-300/60'
                  : 'border-stone-200/90 bg-[#FCFBF8] hover:bg-white hover:border-emerald-400 hover:shadow-md hover:-translate-y-0.5'
              } ${isPopped ? 'animate-avatar-pop' : ''}`}
            >
              {/* Top-left: Credencial del Peregrino button OR Multi-select Check */}
              {multiSelectMode ? (
                <div
                  className={`absolute top-2.5 left-2.5 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-black transition ${
                    isSelected
                      ? 'bg-amber-400 border-amber-600 text-slate-950'
                      : 'bg-white border-stone-300 text-transparent'
                  }`}
                >
                  ✓
                </div>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenStudentProfile(student);
                  }}
                  title={`Abrir Credencial del Peregrino de ${student.name}`}
                  className="absolute top-2 left-2 p-1.5 rounded-full text-slate-400 hover:text-amber-700 hover:bg-amber-50 transition cursor-pointer"
                >
                  <IdCard className="w-4 h-4" />
                </button>
              )}

              {/* Top-right: Cooperative contribution badge */}
              <div
                className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[11px] font-black shadow-2xs flex items-center gap-0.5 ${
                  stats.km > 0
                    ? 'bg-emerald-600 text-white'
                    : 'bg-stone-100 text-slate-400'
                }`}
              >
                {cooperativeOnlyDisplay ? (
                  <span>{stats.trips > 0 ? `⭐ ${stats.trips}` : '·'}</span>
                ) : (
                  <span>{stats.km > 0 ? `${formatNum(stats.km, 1)} km` : '0 km'}</span>
                )}
              </div>

              {/* Cartoon Avatar */}
              <div className="mt-3 mb-2 relative">
                <AvatarSvg
                  avatarId={student.avatarId}
                  size={72}
                  showShellPin={stats.km >= 5}
                  className="drop-shadow-sm group-hover:scale-105 transition-transform"
                />
                {favEmoji && (
                  <span
                    className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white border border-stone-200 shadow text-xs flex items-center justify-center"
                    title="Transporte más usado"
                  >
                    {favEmoji}
                  </span>
                )}
              </div>

              {/* Student Name */}
              <div className="font-extrabold text-sm sm:text-base text-slate-900 leading-tight truncate w-full px-1">
                {student.name}
              </div>

              {/* Class Subtitle when viewing All School */}
              {activeClassId === 'all' && cls && (
                <div className="mt-1 text-[11px] font-bold text-slate-500 truncate max-w-full">
                  {cls.icon} {cls.name}
                </div>
              )}

              {/* Subtle Hover Hint */}
              {!multiSelectMode && (
                <div className="mt-1.5 text-[10px] font-extrabold text-emerald-700 opacity-0 group-hover:opacity-100 transition-opacity">
                  + Registrar km
                </div>
              )}
            </div>
          );
        })}

        {/* Special Card: Quick Group / Collective Contribution */}
        <button
          type="button"
          onClick={() =>
            onOpenAwardForStudents([], activeClassId === 'all' ? null : activeClassId)
          }
          className="rounded-3xl p-3.5 border-2 border-dashed border-amber-300 bg-amber-50/40 hover:bg-amber-50 hover:border-amber-400 transition flex flex-col items-center justify-center text-center min-h-[158px] cursor-pointer group"
        >
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-2xl mb-2 group-hover:scale-110 transition-transform">
            🎒
          </div>
          <span className="font-extrabold text-sm text-amber-950 leading-tight">
            Suma grupal rápida
          </span>
          <span className="text-[11px] font-bold text-amber-700/90 mt-1">
            Excursión o registro general
          </span>
        </button>

        {/* Special Card: Add Students / Paste 25 names */}
        <button
          type="button"
          onClick={() => onOpenManageRoster(activeClassId === 'all' ? classes[0]?.id : activeClassId)}
          className="rounded-3xl p-3.5 border-2 border-dashed border-stone-300 bg-[#FAF7F0]/80 hover:bg-stone-100 hover:border-stone-400 transition flex flex-col items-center justify-center text-center min-h-[158px] cursor-pointer group"
        >
          <div className="w-12 h-12 rounded-2xl bg-white border border-stone-200 text-slate-500 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <UserPlus className="w-6 h-6" />
          </div>
          <span className="font-extrabold text-sm text-slate-700">Añadir alumnos</span>
          <span className="text-[11px] font-bold text-slate-400 mt-0.5">
            1 alumno o pegar 25 de golpe
          </span>
        </button>
      </div>
    </section>
  );
}
