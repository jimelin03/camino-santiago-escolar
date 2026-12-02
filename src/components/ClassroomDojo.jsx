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
  ClipboardCheck,
  School,
  Backpack,
  Star,
  Check,
  Zap,
} from 'lucide-react';
import AvatarSvg from './AvatarSvg';
import { formatNum } from '../utils/format';
import { TRANSPORTS, SCOPES } from '../data/avatars';
import { ClassBadgeIcon, TransportSvg, ScopeSvg } from './CaminoIcons';

const ROLLCALL_KMS = [0.5, 1, 1.5, 2];

export default function ClassroomDojo({
  classes,
  students,
  studentStats,
  classStats,
  cooperativeOnlyDisplay,
  recentlyPoppedIds,
  onOpenAwardForStudents,
  onQuickRollCallSubmit,
  onOpenStudentProfile,
  onOpenManageRoster,
}) {
  const [activeClassId, setActiveClassId] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [multiSelectMode, setMultiSelectMode] = useState(false);
  const [rollCallMode, setRollCallMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  // Express Roll-Call morning defaults
  const [rcKm, setRcKm] = useState(1);
  const [rcTransport, setRcTransport] = useState('andando');
  const [rcScope, setRcScope] = useState('cole');

  const isSelecting = multiSelectMode || rollCallMode;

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
    if (isSelecting) {
      toggleSelectStudent(student.id);
    } else {
      onOpenAwardForStudents([student], student.classId);
    }
  };

  const handleSelectAllVisible = () => {
    if (!rollCallMode) setMultiSelectMode(true);
    setSelectedIds(visibleStudents.map((s) => s.id));
  };

  const handleAwardSelected = () => {
    const chosen = students.filter((s) => selectedIds.includes(s.id));
    if (chosen.length === 0) return;
    const singleClass = activeClassId !== 'all' ? activeClassId : chosen[0]?.classId || null;
    onOpenAwardForStudents(chosen, singleClass);
    setSelectedIds([]);
    setMultiSelectMode(false);
  };

  const handleSubmitRollCall = () => {
    const chosen = students.filter((s) => selectedIds.includes(s.id));
    if (chosen.length === 0 || !onQuickRollCallSubmit) return;
    const totalKm = Math.round(rcKm * chosen.length * 100) / 100;
    const clsId = activeClassId !== 'all' ? activeClassId : chosen[0]?.classId || null;
    onQuickRollCallSubmit({
      kmPerStudent: rcKm,
      totalKmOverride: totalKm,
      transport: rcTransport,
      scope: rcScope,
      studentIds: chosen.map((s) => s.id),
      classId: clsId,
      note: 'Pase de lista rápido',
    });
    setSelectedIds([]);
    setRollCallMode(false);
  };

  const getFavoriteTransportId = (stats) => {
    if (!stats || stats.km <= 0) return null;
    const bt = stats.byTransport || {};
    let best = 'andando';
    if ((bt.bici || 0) > (bt[best] || 0)) best = 'bici';
    if ((bt.patin || 0) > (bt[best] || 0)) best = 'patin';
    return best;
  };

  const rollCallTotalKm = Math.round(rcKm * selectedIds.length * 100) / 100;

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
            {rollCallMode
              ? 'Pase de lista exprés activo: toca cada mano levantada y pulsa «Sumar pase de lista» al terminar.'
              : multiSelectMode
                ? 'Marca a los alumnos que participan hoy y pulsa «Sumar km a seleccionados».'
                : 'Toca un alumno para sumar pasos, abre su Credencial con el icono de carnet o usa el Pase de lista rápido.'}
          </p>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Express Roll-Call Mode */}
          <button
            type="button"
            onClick={() => {
              const next = !rollCallMode;
              setRollCallMode(next);
              setMultiSelectMode(false);
              setSelectedIds([]);
            }}
            className={`px-3.5 py-2 rounded-xl font-extrabold text-xs sm:text-sm flex items-center gap-1.5 border-2 transition cursor-pointer ${
              rollCallMode
                ? 'bg-emerald-600 border-emerald-700 text-white shadow'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900 hover:border-emerald-400'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>{rollCallMode ? 'Pase de lista activo' : 'Pase de lista rápido'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !multiSelectMode;
              setMultiSelectMode(next);
              setRollCallMode(false);
              if (!next) setSelectedIds([]);
            }}
            className={`px-3.5 py-2 rounded-xl font-extrabold text-xs sm:text-sm flex items-center gap-1.5 border-2 transition cursor-pointer ${
              multiSelectMode
                ? 'bg-amber-400 border-amber-500 text-slate-950 shadow'
                : 'bg-[#FAF7F0] border-stone-200 text-slate-700 hover:border-amber-400'
            }`}
          >
            {multiSelectMode ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
            <span>Varios alumnos</span>
          </button>

          <button
            type="button"
            onClick={handleSelectAllVisible}
            disabled={visibleStudents.length === 0}
            className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 font-extrabold text-xs sm:text-sm transition cursor-pointer disabled:opacity-40"
          >
            Marcar clase ({visibleStudents.length})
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

      {/* Express Roll-Call Morning Bar (1-click per student -> 1-click instant submit!) */}
      {rollCallMode && (
        <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-400 space-y-3 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-xs font-black">
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                <span>Pase de lista exprés</span>
              </span>

              {/* Quick Transport Pills */}
              <div className="inline-flex items-center bg-white p-1 rounded-xl border border-emerald-200 gap-1">
                {TRANSPORTS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setRcTransport(t.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold flex items-center gap-1 transition cursor-pointer ${
                      rcTransport === t.id
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 hover:bg-stone-100'
                    }`}
                  >
                    <TransportSvg id={t.id} size={15} />
                    <span>{t.shortLabel}</span>
                  </button>
                ))}
              </div>

              {/* Quick Scope Pills */}
              <div className="inline-flex items-center bg-white p-1 rounded-xl border border-emerald-200 gap-1">
                {SCOPES.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setRcScope(sc.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold flex items-center gap-1 transition cursor-pointer ${
                      rcScope === sc.id
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-stone-100'
                    }`}
                  >
                    <ScopeSvg id={sc.id} size={13} />
                    <span>{sc.shortLabel}</span>
                  </button>
                ))}
              </div>

              {/* Quick Per-Student Distance */}
              <div className="inline-flex items-center bg-white p-1 rounded-xl border border-emerald-200 gap-1">
                {ROLLCALL_KMS.map((km) => (
                  <button
                    key={km}
                    type="button"
                    onClick={() => setRcKm(km)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-black transition cursor-pointer ${
                      rcKm === km
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-600 hover:bg-stone-100'
                    }`}
                  >
                    {String(km).replace('.', ',')} km
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={selectedIds.length === 0}
                onClick={handleSubmitRollCall}
                className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs sm:text-sm shadow-md flex items-center gap-1.5 transition cursor-pointer disabled:opacity-40"
              >
                <Check className="w-4 h-4 text-amber-300" />
                <span>
                  {selectedIds.length === 0
                    ? 'Toca los alumnos abajo'
                    : `Sumar ${selectedIds.length} alumnos (+${formatNum(rollCallTotalKm, 1)} km)`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedIds([]);
                  setRollCallMode(false);
                }}
                className="p-2 rounded-xl bg-white border border-emerald-300 text-slate-600 hover:bg-emerald-100 cursor-pointer"
                title="Cerrar pase de lista"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Class Tabs + Quick Search */}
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
            <School className="w-4 h-4" />
            <span>Todo el colegio</span>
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
                <ClassBadgeIcon icon={cls.icon} className="w-4 h-4" />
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

      {/* Multi-Select Floating Action Banner (standard custom multi-select) */}
      {multiSelectMode && !rollCallMode && (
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

      {/* Pilgrim Kid Profile Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5">
        {visibleStudents.map((student) => {
          const stats = studentStats[student.id] || { km: 0, trips: 0 };
          const isSelected = selectedIds.includes(student.id);
          const isPopped = recentlyPoppedIds.includes(student.id);
          const cls = classMap.get(student.classId);
          const favTransportId = getFavoriteTransportId(stats);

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
                  ? rollCallMode
                    ? 'border-emerald-500 bg-emerald-50/85 shadow-md -translate-y-0.5 ring-2 ring-emerald-300/60'
                    : 'border-amber-400 bg-amber-50/75 shadow-md -translate-y-0.5 ring-2 ring-amber-300/60'
                  : 'border-stone-200/90 bg-[#FCFBF8] hover:bg-white hover:border-emerald-400 hover:shadow-md hover:-translate-y-0.5'
              } ${isPopped ? 'animate-avatar-pop' : ''}`}
            >
              {/* Top-left: Credencial button OR Check circle */}
              {isSelecting ? (
                <div
                  className={`absolute top-2.5 left-2.5 w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${
                    isSelected
                      ? rollCallMode
                        ? 'bg-emerald-600 border-emerald-700 text-white'
                        : 'bg-amber-400 border-amber-600 text-slate-950'
                      : 'bg-white border-stone-300 text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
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
                  <span className="inline-flex items-center gap-0.5">
                    {stats.trips > 0 ? (
                      <>
                        <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                        <span>{stats.trips}</span>
                      </>
                    ) : (
                      '·'
                    )}
                  </span>
                ) : (
                  <span>{stats.km > 0 ? `${formatNum(stats.km, 1)} km` : '0 km'}</span>
                )}
              </div>

              {/* Cartoon Pilgrim Kid Portrait */}
              <div className="mt-3 mb-2 relative">
                <AvatarSvg
                  avatarId={student.avatarId}
                  customConfig={student.customAvatarConfig}
                  customPhotoUrl={student.customAvatarDataUrl}
                  size={74}
                  showShellPin={stats.km >= 5}
                  className="drop-shadow-sm group-hover:scale-105 transition-transform"
                />
                {favTransportId && (
                  <span
                    className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white border border-stone-200 shadow flex items-center justify-center"
                    title="Transporte más usado"
                  >
                    <TransportSvg id={favTransportId} size={14} />
                  </span>
                )}
              </div>

              {/* Student Name */}
              <div className="font-extrabold text-sm sm:text-base text-slate-900 leading-tight truncate w-full px-1">
                {student.name}
              </div>

              {/* Class Subtitle when viewing All School */}
              {activeClassId === 'all' && cls && (
                <div className="mt-1 text-[11px] font-bold text-slate-500 truncate max-w-full inline-flex items-center gap-1">
                  <ClassBadgeIcon icon={cls.icon} className="w-3 h-3 shrink-0" />
                  <span className="truncate">{cls.name}</span>
                </div>
              )}

              {/* Subtle Hover Hint */}
              {!isSelecting && (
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
          <div className="w-13 h-13 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <Backpack className="w-6 h-6" />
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
