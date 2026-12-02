import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  X,
  Camera,
  Upload,
  Trash2,
  MapPin,
  ShieldCheck,
  Send,
  AlertCircle,
  User,
  Users,
  Search,
} from 'lucide-react';
import AvatarSvg from './AvatarSvg';
import { STUDENT_AVATARS } from '../data/avatars';
import { JOURNAL_CATEGORIES } from './journalConfig';
import { optimizeJournalPhoto } from '../utils/journalMedia';
import { formatNum } from '../utils/format';

export default function JournalPostModal({
  isOpen,
  classes = [],
  students = [],
  initialStudentId = null,
  journey,
  onSubmit,
  onClose,
}) {
  const [targetType, setTargetType] = useState('student'); // 'student' | 'group'
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [studentSearch, setStudentSearch] = useState('');

  const [groupLabel, setGroupLabel] = useState('');
  const [groupAvatarId, setGroupAvatarId] = useState(STUDENT_AVATARS[0].id);

  const [category, setCategory] = useState('recorrido');
  const [caption, setCaption] = useState('');
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoMeta, setPhotoMeta] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setSubmitting(false);
    setProcessingPhoto(false);
    setStudentSearch('');

    if (initialStudentId && students.some((s) => s.id === initialStudentId)) {
      const target = students.find((s) => s.id === initialStudentId);
      setTargetType('student');
      setSelectedStudentId(initialStudentId);
      setClassFilter(target?.classId || 'all');
    } else if (students.length > 0) {
      setTargetType('student');
      setSelectedStudentId((prev) =>
        students.some((s) => s.id === prev) ? prev : students[0].id
      );
      setClassFilter('all');
    } else {
      setTargetType('group');
      setSelectedStudentId('');
    }
  }, [isOpen, initialStudentId, students]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return students.filter((st) => {
      if (classFilter !== 'all' && st.classId !== classFilter) return false;
      if (q && !st.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [students, classFilter, studentSearch]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || null,
    [students, selectedStudentId]
  );

  if (!isOpen) return null;

  const handleFileSelected = async (file) => {
    if (!file) return;
    setError('');
    setProcessingPhoto(true);
    try {
      const optimized = await optimizeJournalPhoto(file, 1080, 0.8);
      setPhotoPreview(optimized.dataUrl);
      setPhotoMeta({
        width: optimized.width,
        height: optimized.height,
        approxKb: optimized.approxKb,
      });
    } catch (err) {
      setError(err.message || 'No se pudo procesar la fotografía.');
    } finally {
      setProcessingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileSelected(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!photoPreview && !caption.trim()) {
      setError('Añade una fotografía o escribe el texto del alumno para publicarlo.');
      return;
    }

    if (targetType === 'student' && !selectedStudent) {
      setError('Selecciona el perfil del alumno o cambia a «Perfil de clase / grupo».');
      return;
    }

    if (targetType === 'group' && !groupLabel.trim()) {
      setError('Escribe el nombre del grupo o clase para publicar.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const clsObj = selectedStudent ? classMap.get(selectedStudent.classId) : null;
      await onSubmit({
        studentId: targetType === 'student' ? selectedStudent.id : null,
        authorLabel: targetType === 'student' ? selectedStudent.name : groupLabel.trim(),
        classNameLabel: targetType === 'student' ? clsObj?.name || '' : 'Equipo del centro',
        avatarId: targetType === 'student' ? selectedStudent.avatarId : groupAvatarId,
        category,
        caption: caption.trim(),
        photoDataUrl: photoPreview,
        milestoneName: journey?.currentMilestone?.shortName || 'Puerta del Sol',
        kmAtPost: journey?.lapKm || 0,
        lapAtPost: journey?.currentLap || 1,
      });

      setCaption('');
      setPhotoPreview(null);
      setPhotoMeta(null);
      setGroupLabel('');
      onClose();
    } catch (err) {
      setError(err.message || 'No se pudo guardar la publicación.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickGroupChips = [
    ...classes.slice(0, 4).map((c) => c.name),
    'Patrulla Verde',
    'Equipo Peregrino',
  ];

  const captionPlaceholders = {
    recorrido: 'Transcribe o pega aquí el escrito del alumno sobre su recorrido al cole...',
    reciclaje: 'Describe o transcribe la acción de reciclaje que realizó el alumno o grupo...',
    naturaleza: 'Escribe lo que observó el alumno sobre árboles, paisajes o animales del camino...',
    valores: 'Anota aquí la reflexión o relato entregado por el alumno sobre el proyecto...',
  };

  const targetDisplayName =
    targetType === 'student'
      ? selectedStudent?.name || 'el perfil seleccionado'
      : groupLabel.trim() || 'el grupo';

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#FAF7F0] rounded-3xl max-w-2xl w-full shadow-2xl border border-stone-200 overflow-hidden my-auto">
        {/* Header */}
        <div
          className="px-5 sm:px-6 py-4 text-white flex items-center justify-between gap-3"
          style={{ backgroundColor: 'var(--school-primary)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
              <Camera className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                Área Docente · Diario del Camino
              </p>
              <h3 className="font-display text-lg sm:text-2xl font-bold leading-tight truncate">
                Publicar escrito o foto en un perfil
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer shrink-0"
            aria-label="Cerrar nueva publicación"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto custom-scroll"
        >
          {/* 1. Target Student / Group Profile Picker */}
          <div className="bg-white rounded-3xl p-4 border border-stone-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                1. ¿En qué perfil quieres publicarlo?
              </label>
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                <MapPin className="w-3 h-3" />
                <span>
                  {journey?.currentMilestone?.shortName || 'Puerta del Sol'} · Km{' '}
                  {formatNum(journey?.lapKm || 0, 1)}
                </span>
              </span>
            </div>

            {/* Mode Switch: Student Profile vs Group/Class Profile */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTargetType('student')}
                disabled={students.length === 0}
                className={`px-3 py-2 rounded-2xl border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-45 ${
                  targetType === 'student'
                    ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                    : 'bg-[#FAF7F0] border-stone-200 text-slate-700 hover:border-stone-300'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Perfil de alumno/a</span>
              </button>
              <button
                type="button"
                onClick={() => setTargetType('group')}
                className={`px-3 py-2 rounded-2xl border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  targetType === 'group'
                    ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                    : 'bg-[#FAF7F0] border-stone-200 text-slate-700 hover:border-stone-300'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Perfil de clase / grupo</span>
              </button>
            </div>

            {targetType === 'student' ? (
              <div className="space-y-2.5">
                {/* Class filter + search */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setClassFilter('all')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border transition cursor-pointer ${
                      classFilter === 'all'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-[#FAF7F0] text-slate-600 border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    Todas ({students.length})
                  </button>
                  {classes.map((cls) => (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => setClassFilter(cls.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border transition cursor-pointer ${
                        classFilter === cls.id
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-[#FAF7F0] text-slate-600 border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      {cls.name}
                    </button>
                  ))}
                </div>

                {students.length > 8 && (
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      placeholder="Buscar alumno por nombre..."
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-stone-200 bg-[#FAF7F0] text-xs font-bold text-slate-800 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                )}

                {/* Student Avatar Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-44 overflow-y-auto custom-scroll pr-1">
                  {filteredStudents.map((st) => {
                    const isSelected = selectedStudentId === st.id;
                    const cls = classMap.get(st.classId);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setSelectedStudentId(st.id)}
                        className={`p-2 rounded-2xl border-2 flex items-center gap-2 text-left transition cursor-pointer ${
                          isSelected
                            ? 'bg-amber-50 border-amber-400 shadow-2xs'
                            : 'bg-[#FAF7F0] border-stone-200/80 hover:border-stone-300'
                        }`}
                      >
                        <AvatarSvg
                          avatarId={st.avatarId}
                          customConfig={st.customAvatarConfig}
                          customPhotoUrl={st.customAvatarDataUrl}
                          size={34}
                          className="shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-slate-900 truncate">{st.name}</p>
                          {cls && (
                            <p className="text-[10px] font-bold text-slate-500 truncate">
                              {cls.name}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <AvatarSvg avatarId={groupAvatarId} size={46} className="shrink-0" />
                  <input
                    type="text"
                    maxLength={48}
                    value={groupLabel}
                    onChange={(e) => setGroupLabel(e.target.value)}
                    placeholder="Ej.: Patrulla Verde, 4.º Primaria A, Equipo Bicibús..."
                    className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border-2 border-stone-200 bg-[#FAF7F0] focus:border-emerald-600 focus:outline-none text-sm font-bold text-slate-800"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {quickGroupChips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setGroupLabel(chip)}
                      className="px-2.5 py-1 rounded-full bg-stone-100 hover:bg-amber-100 text-slate-700 hover:text-amber-950 text-[11px] font-extrabold transition cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scroll">
                  {STUDENT_AVATARS.slice(0, 10).map((av) => {
                    const selected = groupAvatarId === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setGroupAvatarId(av.id)}
                        className={`p-0.5 rounded-full border-2 transition cursor-pointer shrink-0 ${
                          selected
                            ? 'border-emerald-600 scale-110 shadow-sm'
                            : 'border-transparent opacity-75 hover:opacity-100'
                        }`}
                        title={av.label}
                        aria-label={`Avatar ${av.label}`}
                      >
                        <AvatarSvg avatarId={av.id} size={34} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 2. Category Picker */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              2. Temática de la publicación
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {JOURNAL_CATEGORIES.map((cat) => {
                const Icon = cat.Icon;
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`px-3 py-2.5 rounded-2xl border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      active
                        ? `${cat.activeClass} shadow-sm`
                        : 'bg-white border-stone-200 text-slate-700 hover:border-stone-300'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Photo Upload (Optional) */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                3. Fotografía del recorrido o actividad (opcional)
              </label>
              {photoMeta && (
                <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  Optimizada · {photoMeta.approxKb} KB
                </span>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileSelected(e.target.files?.[0])}
              className="hidden"
            />

            {photoPreview ? (
              <div className="relative rounded-3xl overflow-hidden border-2 border-stone-200 bg-slate-900 shadow-sm">
                <img
                  src={photoPreview}
                  alt="Vista previa de la foto"
                  className="w-full max-h-[280px] object-contain mx-auto bg-slate-950/90"
                />
                <div className="absolute top-3 right-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white text-slate-900 font-extrabold text-xs shadow flex items-center gap-1.5 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Cambiar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoPreview(null);
                      setPhotoMeta(null);
                    }}
                    className="p-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white shadow cursor-pointer"
                    title="Quitar foto"
                    aria-label="Quitar foto"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`rounded-3xl border-2 border-dashed p-5 text-center transition cursor-pointer ${
                  isDragging
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-stone-300 bg-white hover:border-emerald-500 hover:bg-emerald-50/40'
                }`}
              >
                <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-2">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="font-display text-sm sm:text-base font-bold text-slate-800">
                  {processingPhoto
                    ? 'Optimizando fotografía...'
                    : 'Haz clic para adjuntar una foto o arrástrala aquí'}
                </p>
                <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                  También puedes dejarlo vacío para publicar solo el escrito del alumno
                </p>
              </div>
            )}
          </div>

          {/* 4. Student Written Entry */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                4. Escrito o reflexión del alumno/a
              </label>
              <span className="text-[11px] font-bold text-slate-400">{caption.length}/600</span>
            </div>
            <textarea
              rows={4}
              maxLength={600}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={captionPlaceholders[category]}
              className="w-full px-4 py-3 rounded-2xl border-2 border-stone-200 bg-white focus:border-emerald-600 focus:outline-none text-sm font-semibold text-slate-800 resize-none"
            />
          </div>

          {/* Privacy Tip */}
          <div className="p-3 rounded-2xl bg-emerald-50/90 border border-emerald-200 flex items-start gap-2.5 text-xs font-semibold text-emerald-950">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>
              <strong>Control exclusivo docente:</strong> los alumnos solo podrán ver y explorar los perfiles del Diario; únicamente tú puedes añadir, destacar o eliminar publicaciones desde el Área Docente.
            </span>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-extrabold text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-stone-200/80 hover:bg-stone-200 text-slate-700 font-extrabold text-sm cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting || processingPhoto}
              className="px-6 py-2.5 rounded-xl text-white font-black text-sm shadow-lg flex items-center gap-2 transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: 'var(--school-primary)' }}
            >
              <Send className="w-4 h-4 text-amber-300" />
              <span>
                {submitting ? 'Publicando...' : `Publicar en el perfil de ${targetDisplayName}`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
