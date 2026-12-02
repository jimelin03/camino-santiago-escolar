import React, { useState, useEffect, useMemo } from 'react';
import { X, Footprints, Users, Search, Check, Sparkles, Backpack } from 'lucide-react';
import AvatarSvg from './AvatarSvg';
import { TRANSPORTS, SCOPES } from '../data/avatars';
import { formatNum } from '../utils/format';
import { TransportSvg, ScopeSvg, ClassBadgeIcon } from './CaminoIcons';

const QUICK_KMS = [0.5, 1, 2, 5];

export default function StudentAwardModal({
  isOpen,
  students = [],
  allStudents = [],
  classes = [],
  defaultClassId = null,
  pickerMode = false,
  co2Factor = 0.12,
  onClose,
  onConfirm,
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [showPicker, setShowPicker] = useState(false);
  const [pickerClassId, setPickerClassId] = useState('all');
  const [pickerSearch, setPickerSearch] = useState('');
  const [groupMode, setGroupMode] = useState(false);

  const [kmValue, setKmValue] = useState('1');
  const [transport, setTransport] = useState('andando');
  const [scope, setScope] = useState('cole');
  const [splitMode, setSplitMode] = useState('each');
  const [groupClassId, setGroupClassId] = useState(defaultClassId || '');
  const [participantsManual, setParticipantsManual] = useState(1);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (isOpen) {
      const preIds = students.map((s) => s.id);
      setSelectedIds(preIds);
      setShowPicker(pickerMode);
      setGroupMode(!pickerMode && preIds.length === 0);
      setPickerClassId(defaultClassId || classes[0]?.id || 'all');
      setPickerSearch('');
      setKmValue('1');
      setTransport('andando');
      setScope('cole');
      setSplitMode('each');
      setGroupClassId(defaultClassId || '');
      setParticipantsManual(1);
      setNote('');
    }
  }, [isOpen, students, defaultClassId, pickerMode, classes]);

  const rosterPool = allStudents.length > 0 ? allStudents : students;

  const selectedStudents = useMemo(() => {
    const idSet = new Set(selectedIds);
    return rosterPool.filter((s) => idSet.has(s.id));
  }, [rosterPool, selectedIds]);

  const pickerFilteredStudents = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return rosterPool.filter((s) => {
      if (pickerClassId !== 'all' && s.classId !== pickerClassId) return false;
      if (q && !s.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rosterPool, pickerClassId, pickerSearch]);

  if (!isOpen) return null;

  const isGroupAnonymous = groupMode || (!showPicker && selectedStudents.length === 0);
  const effectiveSelected = isGroupAnonymous ? [] : selectedStudents;
  const isMulti = effectiveSelected.length > 1;
  const parsedKm = Math.max(0, parseFloat(String(kmValue).replace(',', '.')) || 0);

  const computedTotalKm = isGroupAnonymous
    ? Math.round(parsedKm * Math.max(1, Number(participantsManual) || 1) * 100) / 100
    : isMulti && splitMode === 'each'
      ? Math.round(parsedKm * effectiveSelected.length * 100) / 100
      : Math.round(parsedKm * 100) / 100;

  const computedCo2 = computedTotalKm * co2Factor;
  const canSubmit = computedTotalKm > 0 && (isGroupAnonymous || effectiveSelected.length > 0);

  const toggleStudent = (id) => {
    setGroupMode(false);
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const selectAllFiltered = () => {
    setGroupMode(false);
    const ids = pickerFilteredStudents.map((s) => s.id);
    setSelectedIds((prev) => Array.from(new Set([...prev, ...ids])));
  };

  const clearSelection = () => {
    setSelectedIds([]);
  };

  const handleQuickAdd = (delta) => {
    const next = Math.round((parsedKm + delta) * 10) / 10;
    setKmValue(String(next));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    onConfirm({
      kmPerStudent:
        effectiveSelected.length > 0
          ? splitMode === 'each'
            ? parsedKm
            : computedTotalKm / effectiveSelected.length
          : computedTotalKm,
      totalKmOverride: computedTotalKm,
      transport,
      scope,
      studentIds: effectiveSelected.map((s) => s.id),
      classId: isGroupAnonymous
        ? groupClassId || null
        : effectiveSelected[0]?.classId || (pickerClassId !== 'all' ? pickerClassId : null) || defaultClassId || null,
      note:
        note.trim() ||
        (isGroupAnonymous && participantsManual > 1
          ? `Aportación conjunta (${participantsManual} participantes)`
          : ''),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-stone-200 overflow-hidden my-auto">
        {/* Top Banner with Selected Avatar(s) */}
        <div
          className="px-6 py-4 text-white flex items-center justify-between gap-3"
          style={{ backgroundColor: 'var(--school-primary)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            {!isGroupAnonymous && effectiveSelected.length === 1 ? (
              <AvatarSvg
                avatarId={effectiveSelected[0].avatarId}
                customConfig={effectiveSelected[0].customAvatarConfig}
                customPhotoUrl={effectiveSelected[0].customAvatarDataUrl}
                size={50}
                className="shrink-0 bg-white rounded-full p-0.5"
              />
            ) : !isGroupAnonymous && effectiveSelected.length > 1 ? (
              <div className="flex -space-x-3 shrink-0">
                {effectiveSelected.slice(0, 4).map((s) => (
                  <AvatarSvg
                    key={s.id}
                    avatarId={s.avatarId}
                    customConfig={s.customAvatarConfig}
                    customPhotoUrl={s.customAvatarDataUrl}
                    size={40}
                    className="rounded-full ring-2 ring-white bg-white"
                  />
                ))}
                {effectiveSelected.length > 4 && (
                  <div className="w-10 h-10 rounded-full bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center ring-2 ring-white">
                    +{effectiveSelected.length - 4}
                  </div>
                )}
              </div>
            ) : (
              <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                <Footprints className="w-6 h-6" />
              </div>
            )}

            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                Registrar pasos al Camino
              </p>
              <h3 className="font-display text-xl font-bold truncate">
                {isGroupAnonymous
                  ? 'Aportación grupal rápida'
                  : effectiveSelected.length === 1
                    ? effectiveSelected[0].name
                    : effectiveSelected.length > 1
                      ? `${effectiveSelected.length} alumnos seleccionados`
                      : 'Elige alumnos o registro grupal'}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer shrink-0"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto custom-scroll">
          {/* Interactive Fast Classroom Picker */}
          {rosterPool.length > 0 && (
            <div className="rounded-2xl bg-[#FAF7F0] border border-stone-200 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-emerald-700" />
                    <span>¿Quién suma hoy?</span>
                  </span>
                  {!isGroupAnonymous && effectiveSelected.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-black">
                      {effectiveSelected.length} {effectiveSelected.length === 1 ? 'alumno' : 'alumnos'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPicker((v) => !v);
                      setGroupMode(false);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                      showPicker && !groupMode
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-stone-200 text-slate-700 hover:bg-stone-100'
                    }`}
                  >
                    {showPicker && !groupMode ? 'Ocultar lista' : 'Elegir alumnos'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGroupMode((g) => !g);
                      if (!groupMode) setShowPicker(false);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition cursor-pointer inline-flex items-center gap-1 ${
                      isGroupAnonymous
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white border border-stone-200 text-slate-700 hover:bg-stone-100'
                    }`}
                  >
                    <Backpack className="w-3.5 h-3.5" />
                    <span>Grupal rápido</span>
                  </button>
                </div>
              </div>

              {showPicker && !groupMode && (
                <div className="space-y-2.5">
                  {/* Class Filter Chips */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scroll">
                    <button
                      type="button"
                      onClick={() => setPickerClassId('all')}
                      className={`shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                        pickerClassId === 'all'
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-stone-200 text-slate-600 hover:bg-stone-100'
                      }`}
                    >
                      Todas ({rosterPool.length})
                    </button>
                    {classes.map((c) => {
                      const cnt = rosterPool.filter((s) => s.classId === c.id).length;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setPickerClassId(c.id)}
                          className={`shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-extrabold transition cursor-pointer inline-flex items-center gap-1 ${
                            pickerClassId === c.id
                              ? 'text-white shadow-xs'
                              : 'bg-white border border-stone-200 text-slate-700 hover:bg-stone-100'
                          }`}
                          style={pickerClassId === c.id ? { backgroundColor: c.color } : undefined}
                        >
                          <ClassBadgeIcon icon={c.icon} className="w-3 h-3" />
                          <span>
                            {c.name} ({cnt})
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Quick Search + Select All / Clear */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 min-w-[140px]">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={pickerSearch}
                        onChange={(e) => setPickerSearch(e.target.value)}
                        placeholder="Buscar nombre..."
                        className="w-full pl-8 pr-2.5 py-1.5 rounded-xl border border-stone-200 bg-white text-xs font-bold focus:border-emerald-600 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={selectAllFiltered}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[11px] font-extrabold cursor-pointer"
                    >
                      Marcar todos ({pickerFilteredStudents.length})
                    </button>
                    {selectedIds.length > 0 && (
                      <button
                        type="button"
                        onClick={clearSelection}
                        className="px-2.5 py-1.5 rounded-xl bg-stone-200 hover:bg-stone-300 text-slate-700 text-[11px] font-extrabold cursor-pointer"
                      >
                        Limpiar
                      </button>
                    )}
                  </div>

                  {/* Compact Avatar Multi-Select Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-44 overflow-y-auto custom-scroll pr-1">
                    {pickerFilteredStudents.map((st) => {
                      const checked = selectedIds.includes(st.id);
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => toggleStudent(st.id)}
                          className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-left transition cursor-pointer ${
                            checked
                              ? 'bg-amber-100 border-amber-400 text-slate-950 shadow-2xs'
                              : 'bg-white border-stone-200 text-slate-700 hover:border-emerald-400'
                          }`}
                        >
                          <AvatarSvg
                            avatarId={st.avatarId}
                            customConfig={st.customAvatarConfig}
                            customPhotoUrl={st.customAvatarDataUrl}
                            size={26}
                            className="shrink-0"
                          />
                          <span className="text-xs font-extrabold truncate flex-1">{st.name}</span>
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                              checked ? 'bg-emerald-600 text-white' : 'border border-stone-300'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {effectiveSelected.length === 0 && (
                    <p className="text-[11px] font-bold text-amber-800 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Marca uno o varios alumnos arriba, o pulsa «Grupal rápido».</span>
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Anonymous group class & participants picker */}
          {isGroupAnonymous && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200">
              <div>
                <label className="block text-xs font-extrabold text-slate-600 mb-1">
                  Clase que aporta
                </label>
                <select
                  value={groupClassId}
                  onChange={(e) => setGroupClassId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-stone-200 bg-white text-sm font-bold text-slate-800 focus:border-emerald-600 focus:outline-none"
                >
                  <option value="">Todo el colegio</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-600 mb-1">
                  N.º de alumnos (multiplica)
                </label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={participantsManual}
                  onChange={(e) => setParticipantsManual(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full px-3 py-2 rounded-xl border-2 border-stone-200 bg-white text-sm font-extrabold text-slate-800 focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Transport Selector (Vector SVG icons — zero emojis) */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              1. Medio de transporte sostenible
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {TRANSPORTS.map((t) => {
                const active = transport === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTransport(t.id)}
                    className={`py-2.5 px-2 rounded-2xl border-2 flex flex-col items-center gap-1.5 font-extrabold text-xs sm:text-sm transition cursor-pointer ${
                      active
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 shadow-sm scale-[1.02]'
                        : 'border-stone-200 bg-white text-slate-600 hover:border-stone-300'
                    }`}
                  >
                    <TransportSvg id={t.id} size={28} />
                    <span>{t.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scope Selector */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              2. ¿Dónde se realizó el recorrido?
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {SCOPES.map((sc) => {
                const active = scope === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setScope(sc.id)}
                    className={`py-2.5 px-3 rounded-2xl border-2 flex items-center justify-center gap-2 font-extrabold text-xs sm:text-sm transition cursor-pointer ${
                      active
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 shadow-sm'
                        : 'border-stone-200 bg-white text-slate-600 hover:border-stone-300'
                    }`}
                  >
                    <ScopeSvg id={sc.id} size={18} />
                    <span>{sc.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Multi-student mode toggle */}
          {isMulti && (
            <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-600">
                <Users className="w-4 h-4 text-amber-600" />
                <span>¿Cómo repartimos la distancia entre los {effectiveSelected.length} alumnos?</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSplitMode('each')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-extrabold border-2 transition cursor-pointer ${
                    splitMode === 'each'
                      ? 'bg-amber-400 border-amber-500 text-slate-950'
                      : 'bg-white border-stone-200 text-slate-600'
                  }`}
                >
                  Cada alumno suma X km
                </button>
                <button
                  type="button"
                  onClick={() => setSplitMode('total')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-extrabold border-2 transition cursor-pointer ${
                    splitMode === 'total'
                      ? 'bg-amber-400 border-amber-500 text-slate-950'
                      : 'bg-white border-stone-200 text-slate-600'
                  }`}
                >
                  Total del grupo junto
                </button>
              </div>
            </div>
          )}

          {/* Distance Input + Quick Preset Buttons */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              3.{' '}
              {isMulti && splitMode === 'each'
                ? 'Kilómetros por cada alumno/a'
                : isGroupAnonymous && participantsManual > 1
                  ? 'Kilómetros por participante'
                  : 'Distancia recorrida (km)'}
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[130px]">
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="5000"
                  value={kmValue}
                  onChange={(e) => setKmValue(e.target.value)}
                  required
                  className="w-full pl-4 pr-12 py-3 rounded-2xl border-2 border-stone-200 focus:border-emerald-600 focus:outline-none text-xl font-black text-slate-900"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-extrabold text-slate-400">
                  km
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {QUICK_KMS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleQuickAdd(q)}
                    className="px-3 py-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-black text-xs sm:text-sm transition cursor-pointer"
                  >
                    +{String(q).replace('.', ',')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Note */}
          <div>
            <label className="block text-xs font-extrabold text-slate-500 mb-1">
              Nota breve <span className="font-normal text-slate-400">(opcional)</span>
            </label>
            <input
              type="text"
              maxLength={80}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ej. Camino escolar andando, bicibús, excursión..."
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-stone-200 focus:border-emerald-600 focus:outline-none text-sm font-semibold text-slate-800"
            />
          </div>

          {/* Live Impact Preview & Submit */}
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2">
            <div className="text-xs sm:text-sm font-extrabold text-emerald-950">
              Avance total de los peregrinos:
            </div>
            <div className="text-right">
              <div className="font-display text-xl font-bold text-emerald-800">
                +{formatNum(computedTotalKm, 1)} km
              </div>
              <div className="text-[11px] font-extrabold text-emerald-600">
                -{formatNum(computedCo2, 2)} kg CO₂ ahorrados
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full py-3.5 px-6 rounded-2xl text-white font-black text-base shadow-lg flex items-center justify-center gap-2 transition cursor-pointer active:scale-[0.99] disabled:opacity-40"
            style={{ backgroundColor: 'var(--school-primary)' }}
          >
            <Footprints className="w-5 h-5 text-amber-300" />
            <span>
              {!canSubmit && !isGroupAnonymous
                ? 'Selecciona al menos 1 alumno/a'
                : `Sumar +${formatNum(computedTotalKm, 1)} km al Camino`}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
