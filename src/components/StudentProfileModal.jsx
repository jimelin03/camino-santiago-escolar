import React, { useState, useEffect } from 'react';
import { X, Edit3, Trash2, Check, PlusCircle, Sparkles, Stamp, Award, Camera, Palette } from 'lucide-react';
import AvatarSvg from './AvatarSvg';
import { STUDENT_AVATARS, TRANSPORTS } from '../data/avatars';
import { formatNum, formatDateTime, computeEcoMetrics } from '../utils/format';
import {
  ScallopShellSvg,
  ClassBadgeIcon,
  TransportSvg,
  EcoSvg,
  StampSvgIcon,
} from './CaminoIcons';

const CREDENTIAL_STAMPS = [
  {
    id: 'first',
    label: 'Primer paso',
    requirement: '1 recorrido',
    check: (_km, trips) => trips >= 1,
  },
  {
    id: 'walker',
    label: 'Caminante',
    requirement: '5 km',
    check: (km) => km >= 5,
  },
  {
    id: 'explorer',
    label: 'Explorador',
    requirement: '15 km',
    check: (km) => km >= 15,
  },
  {
    id: 'hero',
    label: 'Peregrino Eco',
    requirement: '30 km',
    check: (km) => km >= 30,
  },
  {
    id: 'streak',
    label: 'Constancia',
    requirement: '10 viajes',
    check: (_km, trips) => trips >= 10,
  },
];

export default function StudentProfileModal({
  student,
  stats,
  classes,
  co2Factor,
  onClose,
  onAward,
  onOpenDiploma,
  onPublishJournal,
  onCustomizePilgrim,
  onUpdateStudent,
  onDeleteStudent,
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [classId, setClassId] = useState('');
  const [avatarId, setAvatarId] = useState('minty');

  useEffect(() => {
    if (student) {
      setName(student.name);
      setClassId(student.classId);
      setAvatarId(student.avatarId);
      setEditing(false);
    }
  }, [student]);

  if (!student) return null;

  const safeStats = stats || { km: 0, trips: 0, byTransport: { andando: 0, bici: 0, patin: 0 }, entries: [] };
  const eco = computeEcoMetrics(safeStats.km, co2Factor);
  const cls = classes.find((c) => c.id === student.classId);
  const unlockedCount = CREDENTIAL_STAMPS.filter((s) => s.check(safeStats.km, safeStats.trips)).length;

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onUpdateStudent(student.id, { name: name.trim(), classId, avatarId });
    setEditing(false);
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAF7F0] rounded-3xl max-w-xl w-full shadow-2xl border-2 border-amber-200/80 overflow-hidden my-auto">
        {/* Credential Header */}
        <div
          className="p-5 text-white flex items-center justify-between gap-3 relative overflow-hidden"
          style={{
            background:
              'linear-gradient(135deg, var(--school-primary) 0%, var(--school-primary-dark) 100%)',
          }}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <AvatarSvg
              avatarId={editing ? avatarId : student.avatarId}
              customConfig={editing ? null : student.customAvatarConfig}
              customPhotoUrl={editing ? null : student.customAvatarDataUrl}
              size={68}
              showShellPin={safeStats.km >= 5}
              className="bg-white rounded-full p-0.5 shadow-md shrink-0 ring-2 ring-amber-300"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
                <ScallopShellSvg size={15} color="#FDE047" stroke="#2B1D12" />
                <span>Credencial del Peregrino</span>
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight truncate">
                {student.name}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                {cls && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-bold">
                    <ClassBadgeIcon icon={cls.icon} className="w-3.5 h-3.5" />
                    <span>{cls.name}</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 text-[11px] font-extrabold">
                  <Sparkles className="w-3 h-3" />
                  Equipo cooperativo
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onCustomizePilgrim && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCustomizePilgrim(student);
                }}
                className="p-2 rounded-xl bg-amber-400/90 hover:bg-amber-300 text-slate-950 transition cursor-pointer"
                title="Personalizar peregrino o subir dibujo"
              >
                <Palette className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition cursor-pointer"
              title="Editar nombre, clase o avatar"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition cursor-pointer"
              aria-label="Cerrar Credencial"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5 max-h-[75vh] overflow-y-auto custom-scroll">
          {editing ? (
            <form onSubmit={handleSave} className="bg-white rounded-2xl p-4 border border-stone-200 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-slate-600 mb-1">Nombre o apodo</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 rounded-xl border-2 border-stone-200 focus:border-emerald-600 focus:outline-none text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-600 mb-1">Clase</label>
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border-2 border-stone-200 bg-white text-sm font-bold focus:border-emerald-600 focus:outline-none"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-600 mb-2">
                  Elige su personaje peregrino
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {STUDENT_AVATARS.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setAvatarId(av.id)}
                      className={`p-1 rounded-2xl border-2 flex items-center justify-center transition cursor-pointer ${
                        avatarId === av.id
                          ? 'border-amber-400 bg-amber-50 scale-110 shadow'
                          : 'border-transparent hover:bg-stone-100'
                      }`}
                      title={av.name}
                    >
                      <AvatarSvg avatarId={av.id} size={42} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteStudent(student.id);
                    onClose();
                  }}
                  className="px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Eliminar perfil</span>
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="px-4 py-2 rounded-xl bg-stone-100 text-slate-700 text-xs font-extrabold cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Guardar</span>
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <>
              {/* Personal Cooperative Impact */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-white border border-stone-200 p-3.5 text-center shadow-2xs">
                  <div className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                    {formatNum(safeStats.km, 1)}
                  </div>
                  <div className="text-[11px] font-extrabold text-slate-500">km aportados</div>
                </div>
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-center shadow-2xs">
                  <div className="font-display text-2xl sm:text-3xl font-bold text-emerald-700">
                    {formatNum(eco.co2Kg, 2)}
                  </div>
                  <div className="text-[11px] font-extrabold text-emerald-700">kg CO₂ ahorrados</div>
                </div>
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-center shadow-2xs">
                  <div className="font-display text-2xl sm:text-3xl font-bold text-amber-800">
                    {safeStats.trips}
                  </div>
                  <div className="text-[11px] font-extrabold text-amber-800">recorridos</div>
                </div>
              </div>

              {eco.giantBalloons > 0 && (
                <div className="px-4 py-2.5 rounded-2xl bg-sky-50 border border-sky-200 text-xs font-extrabold text-sky-900 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2">
                    <EcoSvg type="balloon" size={20} className="shrink-0" />
                    <span>Su esfuerzo equivale a evitar {eco.giantBalloons} globos gigantes de CO₂</span>
                  </span>
                  <span className="text-sky-700 shrink-0">Gran trabajo</span>
                </div>
              )}

              {/* Jacobean Stamp Card Grid (Vector SVG stamps — zero emojis!) */}
              <div className="bg-white rounded-2xl p-4 border-2 border-dashed border-amber-300/90 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                    <Stamp className="w-4 h-4 text-amber-600" />
                    <span>Sellos de la Credencial</span>
                  </h4>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-black">
                    {unlockedCount} / {CREDENTIAL_STAMPS.length} sellos
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {CREDENTIAL_STAMPS.map((stamp, idx) => {
                    const unlocked = stamp.check(safeStats.km, safeStats.trips);
                    const tilt = idx % 2 === 0 ? '-rotate-2' : 'rotate-2';
                    return (
                      <div
                        key={stamp.id}
                        className={`rounded-2xl p-2 text-center border-2 flex flex-col items-center justify-center transition ${
                          unlocked
                            ? `bg-amber-50 border-amber-400 text-amber-800 shadow-xs ${tilt}`
                            : 'bg-stone-50 border-dashed border-stone-200 text-slate-400 opacity-60'
                        }`}
                        title={
                          unlocked
                            ? `Sello conseguido: ${stamp.label} (${stamp.requirement})`
                            : `Consigue ${stamp.requirement} para estampar este sello`
                        }
                      >
                        <StampSvgIcon id={stamp.id} size={22} />
                        <span className="mt-1.5 text-[10px] font-black text-slate-800 leading-tight">
                          {stamp.label}
                        </span>
                        <span className="text-[9px] font-bold text-slate-400 mt-0.5">
                          {stamp.requirement}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Transport Breakdown */}
              <div className="grid grid-cols-3 gap-2">
                {TRANSPORTS.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-xl p-2.5 border border-stone-200 bg-white flex items-center justify-between text-xs font-extrabold"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <TransportSvg id={t.id} size={17} />
                      <span>{t.shortLabel}</span>
                    </span>
                    <span className="text-slate-700">
                      {formatNum(safeStats.byTransport?.[t.id] || 0, 1)} km
                    </span>
                  </div>
                ))}
              </div>

              {/* Personal Recent Entries */}
              <div className="bg-white rounded-2xl p-4 border border-stone-200">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                  Últimos pasos registrados de {student.name}
                </h4>
                {safeStats.entries.length === 0 ? (
                  <p className="text-xs font-semibold text-slate-400 py-3 text-center bg-stone-50 rounded-xl">
                    Aún no tiene registros individuales. Cada paso empuja a todo el colegio hacia Santiago.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto custom-scroll pr-1">
                    {[...safeStats.entries].reverse().slice(0, 8).map((e) => (
                      <div
                        key={e.id}
                        className="flex items-center justify-between text-xs px-3 py-2 rounded-xl bg-[#FAF7F0] border border-stone-100"
                      >
                        <div className="min-w-0 flex items-center gap-1.5">
                          <TransportSvg id={e.transport} size={15} className="shrink-0" />
                          <span className="font-extrabold text-slate-700">{formatDateTime(e.date)}</span>
                          {e.note && <span className="text-slate-500 truncate">· {e.note}</span>}
                        </div>
                        <span className="font-black text-emerald-700 shrink-0 ml-2">
                          +{formatNum(e.studentKm, 1)} km
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onAward(student);
                  }}
                  className="w-full py-3 rounded-2xl text-white font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition hover:brightness-110"
                  style={{ backgroundColor: 'var(--school-primary)' }}
                >
                  <PlusCircle className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Sumar km</span>
                </button>

                {onPublishJournal && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onPublishJournal(student);
                    }}
                    className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition"
                  >
                    <Camera className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>Publicar en Diario</span>
                  </button>
                )}

                {onOpenDiploma && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDiploma(student);
                    }}
                    className="w-full py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition"
                  >
                    <Award className="w-4 h-4 shrink-0" />
                    <span>Diploma</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
