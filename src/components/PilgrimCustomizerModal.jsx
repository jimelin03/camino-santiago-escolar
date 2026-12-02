import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  X,
  Palette,
  Upload,
  Shuffle,
  Check,
  Trash2,
  ShieldCheck,
  AlertCircle,
  Camera,
  Sparkles,
} from 'lucide-react';
import AvatarSvg from './AvatarSvg';
import { getAvatarById } from '../data/avatars';
import { optimizeAvatarDrawing } from '../utils/journalMedia';

const HAIR_STYLES = [
  { id: 'pigtails', label: 'Coletas' },
  { id: 'spiky', label: 'Puntas' },
  { id: 'braids', label: 'Trenzas' },
  { id: 'curly', label: 'Rizos' },
  { id: 'buns', label: 'Moñetes' },
  { id: 'bob', label: 'Melena' },
  { id: 'parted', label: 'Raya' },
  { id: 'afro', label: 'Afro' },
];

const SKIN_TONES = ['#FFE0C7', '#FAD3B4', '#F3C29F', '#D69A72', '#B5744B', '#804D32'];
const HAIR_COLORS = ['#1E1612', '#3E2723', '#6D412A', '#9A3F20', '#C98A2E', '#E8C468', '#4F46E5'];
const SHIRT_COLORS = ['#1F5E43', '#2563EB', '#D97706', '#DB2777', '#7C3AED', '#0D9488', '#EA580C', '#E11D48'];
const SCARF_COLORS = ['#F4B915', '#EF4444', '#38BDF8', '#22C55E', '#A855F7', '#F97316'];
const HAT_COLORS = [
  { crown: '#3B2619', brim: '#4A3122', label: 'Marrón' },
  { crown: '#15402E', brim: '#1F5E43', label: 'Verde' },
  { crown: '#1E3A8A', brim: '#2563EB', label: 'Azul' },
  { crown: '#7F1D1D', brim: '#991B1B', label: 'Granate' },
  { crown: '#92400E', brim: '#B45309', label: 'Ocre' },
];
const BG_COLORS = ['#DCFCE7', '#E0F2FE', '#FEF3C7', '#FCE7F3', '#EDE9FE', '#FFEDD5', '#CCFBF1', '#ECFCCB'];

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export default function PilgrimCustomizerModal({
  isOpen,
  students = [],
  classes = [],
  initialStudentId = null,
  onSaveAvatar,
  onClose,
}) {
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [tab, setTab] = useState('design'); // 'design' | 'upload'
  const [draftConfig, setDraftConfig] = useState(null);
  const [draftPhotoUrl, setDraftPhotoUrl] = useState(null);
  const [photoKb, setPhotoKb] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || null,
    [students, selectedStudentId]
  );

  // Sync student selection when opening modal
  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setProcessing(false);
    setPhotoKb(null);

    const targetId =
      initialStudentId && students.some((s) => s.id === initialStudentId)
        ? initialStudentId
        : students[0]?.id || '';
    setSelectedStudentId(targetId);

    const target = students.find((s) => s.id === targetId);
    if (target) {
      setClassFilter(initialStudentId ? target.classId : 'all');
    }
  }, [isOpen, initialStudentId, students]);

  // Load current student's avatar config / custom drawing whenever selectedStudent changes
  useEffect(() => {
    if (!selectedStudent) return;
    const base = getAvatarById(selectedStudent.avatarId);
    const merged = {
      bg: base.bg,
      skin: base.skin,
      hair: base.hair,
      hairStyle: base.hairStyle,
      shirt: base.shirt,
      scarf: base.scarf,
      hat: base.hat,
      hatColor: '#3B2619',
      hatBrimColor: '#4A3122',
      glasses: base.glasses,
      ...(selectedStudent.customAvatarConfig || {}),
    };
    setDraftConfig(merged);
    setDraftPhotoUrl(selectedStudent.customAvatarDataUrl || null);
    setTab(selectedStudent.customAvatarDataUrl ? 'upload' : 'design');
    setPhotoKb(null);
    setError('');
  }, [selectedStudent]);

  const filteredStudents = useMemo(() => {
    if (classFilter === 'all') return students;
    return students.filter((s) => s.classId === classFilter);
  }, [students, classFilter]);

  if (!isOpen) return null;

  const handleRandomize = () => {
    const hatChoice = pickRandom(HAT_COLORS);
    setDraftPhotoUrl(null);
    setTab('design');
    setDraftConfig({
      bg: pickRandom(BG_COLORS),
      skin: pickRandom(SKIN_TONES),
      hair: pickRandom(HAIR_COLORS),
      hairStyle: pickRandom(HAIR_STYLES).id,
      shirt: pickRandom(SHIRT_COLORS),
      scarf: pickRandom(SCARF_COLORS),
      hat: Math.random() > 0.25,
      hatColor: hatChoice.crown,
      hatBrimColor: hatChoice.brim,
      glasses: Math.random() > 0.72,
    });
  };

  const handleFileUpload = async (file) => {
    if (!file) return;
    setError('');
    setProcessing(true);
    try {
      const optimized = await optimizeAvatarDrawing(file, 256, 0.84);
      setDraftPhotoUrl(optimized.dataUrl);
      setPhotoKb(optimized.approxKb);
      setTab('upload');
    } catch (err) {
      setError(err.message || 'No se pudo cargar tu imagen.');
    } finally {
      setProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSave = () => {
    if (!selectedStudent) return;
    onSaveAvatar(selectedStudent.id, {
      customAvatarDataUrl: tab === 'upload' ? draftPhotoUrl : null,
      customAvatarConfig: draftConfig,
    });
    onClose();
  };

  const activePreviewPhoto = tab === 'upload' ? draftPhotoUrl : null;

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#FAF7F0] rounded-3xl max-w-3xl w-full shadow-2xl border border-stone-200 overflow-hidden my-auto">
        {/* Header */}
        <div
          className="px-5 sm:px-6 py-4 text-white flex items-center justify-between gap-3"
          style={{ backgroundColor: 'var(--school-primary)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
              <Palette className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                Taller creativo · Mi avatar del Camino
              </p>
              <h3 className="font-display text-lg sm:text-2xl font-bold leading-tight truncate">
                Personaliza tu propio peregrino
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer shrink-0"
            aria-label="Cerrar personalizador"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto custom-scroll">
          {students.length === 0 ? (
            <div className="p-8 text-center rounded-3xl bg-white border border-stone-200 space-y-2">
              <p className="font-display text-lg font-bold text-slate-800">
                Aún no hay alumnos creados en el colegio
              </p>
              <p className="text-xs font-semibold text-slate-500">
                El profesor debe añadir primero los perfiles de clase desde el Área Docente.
              </p>
            </div>
          ) : (
            <>
              {/* Student Selector Strip (when not locked to one student, OR switchable cleanly with ZERO km/scores!) */}
              {!initialStudentId && (
                <div className="bg-white rounded-2xl p-3.5 border border-stone-200 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      1. Elige tu nombre
                    </span>
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setClassFilter('all')}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border transition cursor-pointer ${
                          classFilter === 'all'
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-[#FAF7F0] text-slate-600 border-stone-200'
                        }`}
                      >
                        Todas
                      </button>
                      {classes.map((cls) => (
                        <button
                          key={cls.id}
                          type="button"
                          onClick={() => setClassFilter(cls.id)}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border transition cursor-pointer ${
                            classFilter === cls.id
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : 'bg-[#FAF7F0] text-slate-600 border-stone-200'
                          }`}
                        >
                          {cls.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scroll">
                    {filteredStudents.map((st) => {
                      const active = st.id === selectedStudentId;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setSelectedStudentId(st.id)}
                          className={`shrink-0 pl-1.5 pr-3 py-1 rounded-full border-2 flex items-center gap-2 transition cursor-pointer ${
                            active
                              ? 'bg-amber-50 border-amber-400 text-slate-950 shadow-2xs'
                              : 'bg-[#FAF7F0] border-stone-200 text-slate-700 hover:border-stone-300'
                          }`}
                        >
                          <AvatarSvg
                            avatarId={st.avatarId}
                            customConfig={st.customAvatarConfig}
                            customPhotoUrl={st.customAvatarDataUrl}
                            size={28}
                          />
                          <span className="text-xs font-extrabold">{st.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Main Studio Split: Live Preview Left + Designer / Drawing Upload Right */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                {/* Left: Live Pilgrim Pedestal */}
                <div className="md:col-span-5 bg-white rounded-3xl p-5 border border-stone-200 flex flex-col items-center text-center space-y-3.5 shadow-2xs">
                  <div className="p-1.5 rounded-full bg-gradient-to-tr from-amber-400 via-emerald-500 to-amber-500 shadow-md">
                    <div className="p-1.5 rounded-full bg-white">
                      <AvatarSvg
                        avatarId={selectedStudent?.avatarId}
                        customConfig={draftConfig}
                        customPhotoUrl={activePreviewPhoto}
                        size={132}
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                      Vista previa en vivo
                    </p>
                    <h4 className="font-display text-2xl font-bold text-slate-900">
                      {selectedStudent?.name}
                    </h4>
                    <p className="text-xs font-semibold text-slate-500 mt-0.5">
                      {activePreviewPhoto
                        ? 'Dibujo o foto personalizada'
                        : 'Peregrino ilustrado a medida'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRandomize}
                    className="w-full px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 font-extrabold text-xs inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Sorpresa aleatoria</span>
                  </button>
                </div>

                {/* Right: 2 Tabs (Designer vs Upload Drawing/Photo) */}
                <div className="md:col-span-7 space-y-4">
                  {/* Tab Selector */}
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-stone-200/70">
                    <button
                      type="button"
                      onClick={() => setTab('design')}
                      className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        tab === 'design'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>Diseñar peregrino</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('upload')}
                      className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        tab === 'upload'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Upload className="w-4 h-4 text-emerald-700" />
                      <span>Subir mi dibujo / foto</span>
                    </button>
                  </div>

                  {tab === 'design' && draftConfig ? (
                    <div className="bg-white rounded-3xl p-4 border border-stone-200 space-y-3.5">
                      {/* Hair Style */}
                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                          Peinado
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {HAIR_STYLES.map((hs) => (
                            <button
                              key={hs.id}
                              type="button"
                              onClick={() => setDraftConfig((c) => ({ ...c, hairStyle: hs.id }))}
                              className={`px-2.5 py-1 rounded-xl border text-xs font-extrabold transition cursor-pointer ${
                                draftConfig.hairStyle === hs.id
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-[#FAF7F0] text-slate-700 border-stone-200 hover:border-stone-300'
                              }`}
                            >
                              {hs.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Skin & Hair Color */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                            Tono de piel
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {SKIN_TONES.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                onClick={() => setDraftConfig((c) => ({ ...c, skin: hex }))}
                                className={`w-7 h-7 rounded-full border-2 transition cursor-pointer ${
                                  draftConfig.skin === hex
                                    ? 'border-slate-900 scale-110 shadow'
                                    : 'border-white ring-1 ring-stone-300'
                                }`}
                                style={{ backgroundColor: hex }}
                                aria-label={`Tono de piel ${hex}`}
                              />
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                            Color de pelo
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {HAIR_COLORS.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                onClick={() => setDraftConfig((c) => ({ ...c, hair: hex }))}
                                className={`w-7 h-7 rounded-full border-2 transition cursor-pointer ${
                                  draftConfig.hair === hex
                                    ? 'border-amber-400 scale-110 shadow ring-2 ring-slate-900'
                                    : 'border-white ring-1 ring-stone-300'
                                }`}
                                style={{ backgroundColor: hex }}
                                aria-label={`Color de pelo ${hex}`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Shirt & Scarf */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                            Capa / Camiseta
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {SHIRT_COLORS.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                onClick={() => setDraftConfig((c) => ({ ...c, shirt: hex }))}
                                className={`w-7 h-7 rounded-full border-2 transition cursor-pointer ${
                                  draftConfig.shirt === hex
                                    ? 'border-slate-900 scale-110 shadow'
                                    : 'border-white ring-1 ring-stone-300'
                                }`}
                                style={{ backgroundColor: hex }}
                                aria-label={`Camiseta ${hex}`}
                              />
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                            Pañuelo del Camino
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {SCARF_COLORS.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                onClick={() => setDraftConfig((c) => ({ ...c, scarf: hex }))}
                                className={`w-7 h-7 rounded-full border-2 transition cursor-pointer ${
                                  draftConfig.scarf === hex
                                    ? 'border-slate-900 scale-110 shadow'
                                    : 'border-white ring-1 ring-stone-300'
                                }`}
                                style={{ backgroundColor: hex }}
                                aria-label={`Pañuelo ${hex}`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Hat & Glasses & Circle Background */}
                      <div className="space-y-2.5 pt-1 border-t border-stone-100">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setDraftConfig((c) => ({ ...c, hat: !c.hat }))}
                            className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold transition cursor-pointer ${
                              draftConfig.hat
                                ? 'bg-amber-400 border-amber-500 text-slate-950'
                                : 'bg-[#FAF7F0] border-stone-200 text-slate-600'
                            }`}
                          >
                            {draftConfig.hat ? 'Sombrero peregrino: Sí' : 'Sombrero peregrino: No'}
                          </button>

                          <button
                            type="button"
                            onClick={() => setDraftConfig((c) => ({ ...c, glasses: !c.glasses }))}
                            className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold transition cursor-pointer ${
                              draftConfig.glasses
                                ? 'bg-emerald-600 border-emerald-700 text-white'
                                : 'bg-[#FAF7F0] border-stone-200 text-slate-600'
                            }`}
                          >
                            {draftConfig.glasses ? 'Gafas: Sí' : 'Gafas: No'}
                          </button>
                        </div>

                        {draftConfig.hat && (
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-extrabold text-slate-400">
                              Color del sombrero:
                            </span>
                            <div className="flex items-center gap-1.5">
                              {HAT_COLORS.map((hc) => (
                                <button
                                  key={hc.label}
                                  type="button"
                                  onClick={() =>
                                    setDraftConfig((c) => ({
                                      ...c,
                                      hatColor: hc.crown,
                                      hatBrimColor: hc.brim,
                                    }))
                                  }
                                  className={`w-6 h-6 rounded-full border-2 transition cursor-pointer ${
                                    draftConfig.hatColor === hc.crown
                                      ? 'border-amber-400 scale-110 ring-2 ring-slate-900'
                                      : 'border-white ring-1 ring-stone-300'
                                  }`}
                                  style={{ backgroundColor: hc.crown }}
                                  title={hc.label}
                                  aria-label={`Sombrero ${hc.label}`}
                                />
                              ))}
                            </div>
                          </div>
                        )}

                        <div>
                          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                            Color de fondo
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {BG_COLORS.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                onClick={() => setDraftConfig((c) => ({ ...c, bg: hex }))}
                                className={`w-7 h-7 rounded-full border-2 transition cursor-pointer ${
                                  draftConfig.bg === hex
                                    ? 'border-slate-900 scale-110 shadow'
                                    : 'border-white ring-1 ring-stone-300'
                                }`}
                                style={{ backgroundColor: hex }}
                                aria-label={`Fondo ${hex}`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Upload Drawing or Photo Tab */
                    <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-200 space-y-3.5">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e.target.files?.[0])}
                        className="hidden"
                      />

                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragging(false);
                          const f = e.dataTransfer?.files?.[0];
                          if (f) handleFileUpload(f);
                        }}
                        onClick={() => fileInputRef.current?.click()}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            fileInputRef.current?.click();
                          }
                        }}
                        className={`rounded-2xl border-2 border-dashed p-6 text-center transition cursor-pointer ${
                          isDragging
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'border-stone-300 bg-[#FAF7F0] hover:border-emerald-500 hover:bg-emerald-50/40'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-2">
                          <Camera className="w-6 h-6" />
                        </div>
                        <p className="font-display text-base font-bold text-slate-900">
                          {processing
                            ? 'Recortando y optimizando tu dibujo...'
                            : draftPhotoUrl
                            ? 'Haz clic para cambiar tu dibujo o foto'
                            : 'Sube tu dibujo del peregrino o una foto'}
                        </p>
                        <p className="text-xs font-semibold text-slate-500 mt-1">
                          Se recorta automáticamente en círculo (JPG, PNG, WEBP o SVG)
                        </p>
                        {photoKb && (
                          <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[11px] font-extrabold">
                            Optimizado · {photoKb} KB
                          </span>
                        )}
                      </div>

                      {draftPhotoUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setDraftPhotoUrl(null);
                            setPhotoKb(null);
                            setTab('design');
                          }}
                          className="w-full px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Quitar imagen y volver al peregrino ilustrado</span>
                        </button>
                      )}

                      <div className="p-3 rounded-2xl bg-emerald-50/90 border border-emerald-200 flex items-start gap-2 text-xs font-semibold text-emerald-950">
                        <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        <span>
                          <strong>Idea creativa:</strong> puedes dibujar a tu propio peregrino en papel, sacarle una foto y subirla aquí para que sea tu icono oficial del Camino.
                        </span>
                      </div>
                    </div>
                  )}

                  {error && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-extrabold text-red-700 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-stone-200">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-stone-200/80 hover:bg-stone-200 text-slate-700 font-extrabold text-sm cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={processing || !selectedStudent || (tab === 'upload' && !draftPhotoUrl)}
                  onClick={handleSave}
                  className="px-6 py-2.5 rounded-xl text-white font-black text-sm shadow-lg flex items-center gap-2 transition hover:brightness-110 disabled:opacity-50 cursor-pointer"
                  style={{ backgroundColor: 'var(--school-primary)' }}
                >
                  <Check className="w-4 h-4 text-amber-300 stroke-[3]" />
                  <span>Guardar peregrino de {selectedStudent?.name}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
