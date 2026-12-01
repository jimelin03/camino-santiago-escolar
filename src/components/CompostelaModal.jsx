import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  X,
  Printer,
  Download,
  Award,
  User,
  School as SchoolIcon,
  FileText,
  Users,
  Loader2,
} from 'lucide-react';
import {
  renderDiplomaToCanvas,
  downloadCanvasAsDiplomaPng,
  sanitizeFilenameSegment,
  DEFAULT_TEACHER_NAME,
  DIPLOMA_WIDTH,
  DIPLOMA_HEIGHT,
} from '../utils/diplomaRenderer';
import {
  createA4LandscapePdfBlob,
  triggerBlobDownload,
  printDiplomaImagesClean,
} from '../utils/pdfBuilder';
import { formatNum } from '../utils/format';

export default function CompostelaModal({
  isOpen,
  school,
  classes = [],
  students = [],
  studentStats = {},
  initialStudentId = null,
  onClose,
}) {
  const canvasRef = useRef(null);
  const [selectedStudentId, setSelectedStudentId] = useState(initialStudentId || '');
  const [studentName, setStudentName] = useState('');
  const [schoolName, setSchoolName] = useState(school.name || '');
  const [teacherName, setTeacherName] = useState(DEFAULT_TEACHER_NAME);
  const [fillSignature, setFillSignature] = useState(false);
  const [includeSchoolLogo, setIncludeSchoolLogo] = useState(false);
  const [includeMetricsLine, setIncludeMetricsLine] = useState(false);
  const [batchClassId, setBatchClassId] = useState(classes[0]?.id || '');
  const [batchBusy, setBatchBusy] = useState(false);
  const [batchProgress, setBatchProgress] = useState({ done: 0, total: 0 });
  const [renderError, setRenderError] = useState('');

  const groupedClasses = useMemo(() => {
    return classes.map((cls) => ({
      ...cls,
      members: students.filter((s) => s.classId === cls.id),
    }));
  }, [classes, students]);

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);

  const buildAchievementLineForStudent = (st) => {
    if (!includeMetricsLine || !st) return '';
    const cls = classMap.get(st.classId);
    const stats = studentStats[st.id] || { km: 0 };
    const co2 = stats.km * (school.co2Factor || 0.12);
    const parts = [];
    if (cls?.name) parts.push(cls.name);
    if (stats.km > 0) {
      parts.push(`${formatNum(stats.km, 1)} km recorridos`);
      parts.push(`${formatNum(co2, 2)} kg de CO₂ ahorrados`);
    }
    return parts.join(' · ');
  };

  useEffect(() => {
    if (!isOpen) return;
    setSchoolName(school.name || '');
    setTeacherName(DEFAULT_TEACHER_NAME);
    setFillSignature(false);
    setIncludeSchoolLogo(false);
    setIncludeMetricsLine(false);
    setBatchBusy(false);
    setRenderError('');

    if (initialStudentId) {
      const found = students.find((s) => s.id === initialStudentId);
      setSelectedStudentId(initialStudentId);
      setStudentName(found ? found.name : '');
      setBatchClassId(found?.classId || classes[0]?.id || '');
    } else if (students.length > 0) {
      setSelectedStudentId(students[0].id);
      setStudentName(students[0].name);
      setBatchClassId(students[0].classId || classes[0]?.id || '');
    } else {
      setSelectedStudentId('');
      setStudentName('');
      setBatchClassId(classes[0]?.id || '');
    }
  }, [isOpen, initialStudentId, school.name, students, classes]);

  const activeStudentObj = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || null,
    [students, selectedStudentId]
  );

  const handleSelectStudent = (val) => {
    setSelectedStudentId(val);
    if (val === '__custom__') {
      setStudentName('');
      return;
    }
    const found = students.find((s) => s.id === val);
    if (found) {
      setStudentName(found.name);
      setBatchClassId(found.classId);
    }
  };

  // Live crisp 2000x1414 canvas rendering
  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;
    let cancelled = false;

    const achievementLine = buildAchievementLineForStudent(activeStudentObj);

    renderDiplomaToCanvas(canvasRef.current, {
      schoolName,
      studentName,
      teacherName,
      studentSignature: fillSignature ? studentName : '',
      achievementLine,
      schoolLogoDataUrl: school.logoDataUrl || null,
      includeSchoolLogo,
    }).catch((err) => {
      if (!cancelled) {
        setRenderError(err.message || 'No se pudo generar el diploma.');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    isOpen,
    schoolName,
    studentName,
    teacherName,
    fillSignature,
    includeSchoolLogo,
    includeMetricsLine,
    school.logoDataUrl,
    activeStudentObj,
  ]);

  if (!isOpen) return null;

  const batchStudents = students.filter((s) => s.classId === batchClassId);
  const batchClassObj = classMap.get(batchClassId);

  const handleDownloadPng = () => {
    downloadCanvasAsDiplomaPng(canvasRef.current, studentName || schoolName || 'Camino_Santiago');
  };

  // Direct crisp 1-page A4 Landscape PDF download (zero blank pages!)
  const handleDownloadSinglePdf = () => {
    if (!canvasRef.current) return;
    const jpegDataUrl = canvasRef.current.toDataURL('image/jpeg', 0.94);
    const pdfBlob = createA4LandscapePdfBlob([
      { jpegDataUrl, width: DIPLOMA_WIDTH, height: DIPLOMA_HEIGHT },
    ]);
    const safe = sanitizeFilenameSegment(studentName || schoolName || 'Estudiante');
    triggerBlobDownload(pdfBlob, `Diploma_Camino_Santiago_${safe}.pdf`);
  };

  // Clean dedicated hidden-iframe print (guaranteed exact 1 full-bleed A4 landscape page!)
  const handleCleanPrint = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.95);
    printDiplomaImagesClean([dataUrl]);
  };

  // Batch generate a SINGLE multi-page A4 landscape PDF for an entire class (e.g. 25 students in 1 click!)
  const handleBatchClassPdf = async (mode = 'pdf') => {
    if (batchStudents.length === 0 || batchBusy) return;
    setBatchBusy(true);
    setBatchProgress({ done: 0, total: batchStudents.length });
    setRenderError('');

    try {
      const offscreen = document.createElement('canvas');
      offscreen.width = DIPLOMA_WIDTH;
      offscreen.height = DIPLOMA_HEIGHT;

      const pages = [];
      for (let i = 0; i < batchStudents.length; i++) {
        const st = batchStudents[i];
        await renderDiplomaToCanvas(offscreen, {
          schoolName,
          studentName: st.name,
          teacherName,
          studentSignature: fillSignature ? st.name : '',
          achievementLine: buildAchievementLineForStudent(st),
          schoolLogoDataUrl: school.logoDataUrl || null,
          includeSchoolLogo,
        });
        pages.push({
          jpegDataUrl: offscreen.toDataURL('image/jpeg', 0.92),
          width: DIPLOMA_WIDTH,
          height: DIPLOMA_HEIGHT,
        });
        setBatchProgress({ done: i + 1, total: batchStudents.length });
      }

      if (mode === 'print') {
        printDiplomaImagesClean(pages.map((p) => p.jpegDataUrl));
      } else {
        const pdfBlob = createA4LandscapePdfBlob(pages);
        const safeClass = sanitizeFilenameSegment(batchClassObj?.name || 'Clase');
        triggerBlobDownload(pdfBlob, `Diplomas_${safeClass}_${batchStudents.length}_alumnos.pdf`);
      }
    } catch (err) {
      setRenderError(err.message || 'No se pudieron generar los diplomas en lote.');
    } finally {
      setBatchBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-[#FAF7F0] rounded-3xl max-w-5xl w-full shadow-2xl border border-amber-200/80 overflow-hidden my-auto flex flex-col max-h-[94vh]">
        {/* Top Modal Header */}
        <div
          className="px-5 sm:px-6 py-4 text-white flex items-center justify-between gap-3 shrink-0"
          style={{ backgroundColor: 'var(--school-primary)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                Diploma oficial descargable (A4 horizontal)
              </p>
              <h3 className="font-display text-lg sm:text-2xl font-bold leading-tight truncate">
                Diploma de Reconocimiento · Camino de Santiago Escolar
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer shrink-0"
            aria-label="Cerrar diploma"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body: Controls + Live Diploma Preview */}
        <div className="p-4 sm:p-5 overflow-y-auto custom-scroll space-y-4">
          {/* Personalization Bar */}
          <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-2xs space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Elegir alumno/a</span>
                </label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => handleSelectStudent(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-stone-200 bg-[#FAF7F0] focus:bg-white focus:border-emerald-600 focus:outline-none text-xs sm:text-sm font-bold text-slate-800"
                >
                  {groupedClasses.map((cls) =>
                    cls.members.length > 0 ? (
                      <optgroup key={cls.id} label={cls.name}>
                        {cls.members.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.name}
                          </option>
                        ))}
                      </optgroup>
                    ) : null
                  )}
                  <option value="__custom__">Escribir otro nombre...</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                  Nombre del estudiante
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Nombre y apellidos..."
                  className="w-full px-3 py-2 rounded-xl border-2 border-stone-200 bg-white focus:border-emerald-600 focus:outline-none text-xs sm:text-sm font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
                  <SchoolIcon className="w-3.5 h-3.5 text-amber-600" />
                  <span>Colegio</span>
                </label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="Nombre del colegio..."
                  className="w-full px-3 py-2 rounded-xl border-2 border-stone-200 bg-white focus:border-emerald-600 focus:outline-none text-xs sm:text-sm font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                  Profesor / Profesora
                </label>
                <input
                  type="text"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  placeholder={DEFAULT_TEACHER_NAME}
                  className="w-full px-3 py-2 rounded-xl border-2 border-stone-200 bg-white focus:border-emerald-600 focus:outline-none text-xs sm:text-sm font-bold text-slate-900"
                />
              </div>
            </div>

            {/* Clean Optional Toggles */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-bold text-slate-600">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={fillSignature}
                  onChange={(e) => setFillSignature(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                <span>Rellenar firma del alumno</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeMetricsLine}
                  onChange={(e) => setIncludeMetricsLine(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                <span>Añadir clase, km y CO₂ del alumno</span>
              </label>

              {school.logoDataUrl && (
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeSchoolLogo}
                    onChange={(e) => setIncludeSchoolLogo(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                  <span>Estampar escudo del colegio</span>
                </label>
              )}
            </div>
          </div>

          {renderError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700 text-center">
              {renderError}
            </div>
          )}

          {/* Live Crisp Diploma Preview */}
          <div className="bg-white rounded-2xl p-2 sm:p-3 shadow-md border border-amber-200/90 flex items-center justify-center">
            <canvas
              ref={canvasRef}
              className="w-full h-auto max-h-[42vh] object-contain rounded-xl shadow-xs"
            />
          </div>

          {/* Batch Full-Class Diploma Generator (prints/downloads all 25 students in 1 A4 PDF!) */}
          {students.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-extrabold text-slate-900">
                    Generar todos los diplomas de una clase de golpe
                  </p>
                  <p className="text-[11px] font-semibold text-amber-900/90">
                    Crea un único archivo PDF A4 horizontal (1 hoja exacta por alumno, sin páginas en blanco).
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={batchClassId}
                  onChange={(e) => setBatchClassId(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-amber-300 bg-white text-xs font-extrabold text-slate-800"
                >
                  {classes.map((cls) => {
                    const cnt = students.filter((s) => s.classId === cls.id).length;
                    return (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} ({cnt})
                      </option>
                    );
                  })}
                </select>

                <button
                  type="button"
                  disabled={batchBusy || batchStudents.length === 0}
                  onClick={() => handleBatchClassPdf('pdf')}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer disabled:opacity-40"
                >
                  {batchBusy ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>
                        Generando {batchProgress.done}/{batchProgress.total}...
                      </span>
                    </>
                  ) : (
                    <>
                      <FileText className="w-3.5 h-3.5 text-amber-400" />
                      <span>PDF toda la clase ({batchStudents.length})</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Always-Visible Download & Print Footer Bar */}
        <div className="px-5 sm:px-6 py-3.5 bg-white border-t border-stone-200 flex flex-wrap items-center justify-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleDownloadSinglePdf}
            className="px-5 py-3 rounded-2xl text-white font-black text-xs sm:text-sm shadow-lg flex items-center gap-2 transition hover:brightness-110 active:scale-[0.99] cursor-pointer"
            style={{ backgroundColor: 'var(--school-primary)' }}
          >
            <FileText className="w-4 h-4 text-amber-300" />
            <span>Descargar PDF (1 pág. A4)</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            className="px-5 py-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-950 font-black text-xs sm:text-sm flex items-center gap-2 transition cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-700" />
            <span>Descargar Imagen (PNG)</span>
          </button>

          <button
            type="button"
            onClick={handleCleanPrint}
            className="px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow-md flex items-center gap-2 transition active:scale-[0.99] cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir (A4 exacto)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
