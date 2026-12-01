import React, { useState, useEffect, useRef, useMemo } from 'react';
import { X, Printer, Download, Award, User, School as SchoolIcon } from 'lucide-react';
import {
  renderDiplomaToCanvas,
  downloadCanvasAsDiplomaPng,
  DEFAULT_TEACHER_NAME,
} from '../utils/diplomaRenderer';

export default function CompostelaModal({
  isOpen,
  school,
  classes = [],
  students = [],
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
  const [renderError, setRenderError] = useState('');

  // Group students by class for clean classroom dropdown
  const groupedClasses = useMemo(() => {
    return classes.map((cls) => ({
      ...cls,
      members: students.filter((s) => s.classId === cls.id),
    }));
  }, [classes, students]);

  // Sync defaults when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setSchoolName(school.name || '');
    setTeacherName(DEFAULT_TEACHER_NAME);
    setFillSignature(false);
    setIncludeSchoolLogo(false);
    setRenderError('');

    if (initialStudentId) {
      const found = students.find((s) => s.id === initialStudentId);
      setSelectedStudentId(initialStudentId);
      setStudentName(found ? found.name : '');
    } else if (students.length > 0) {
      setSelectedStudentId(students[0].id);
      setStudentName(students[0].name);
    } else {
      setSelectedStudentId('');
      setStudentName('');
    }
  }, [isOpen, initialStudentId, school.name, students]);

  const handleSelectStudent = (val) => {
    setSelectedStudentId(val);
    if (val === '__custom__') {
      setStudentName('');
      return;
    }
    const found = students.find((s) => s.id === val);
    if (found) {
      setStudentName(found.name);
    }
  };

  // Live crisp 2000x1414 canvas rendering
  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;
    let cancelled = false;

    renderDiplomaToCanvas(canvasRef.current, {
      schoolName,
      studentName,
      teacherName,
      studentSignature: fillSignature ? studentName : '',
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
    school.logoDataUrl,
  ]);

  if (!isOpen) return null;

  const handleDownloadPng = () => {
    downloadCanvasAsDiplomaPng(canvasRef.current, studentName || schoolName || 'Camino_Santiago');
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-[#FAF7F0] rounded-3xl max-w-5xl w-full shadow-2xl border border-amber-200/80 overflow-hidden my-auto flex flex-col max-h-[94vh]">
        {/* Top Modal Header */}
        <div
          className="no-print px-5 sm:px-6 py-4 text-white flex items-center justify-between gap-3 shrink-0"
          style={{ backgroundColor: 'var(--school-primary)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                Diploma oficial descargable
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-bold leading-tight truncate">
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
        <div className="p-4 sm:p-6 overflow-y-auto custom-scroll space-y-5">
          {/* Compact Personalization Bar */}
          <div className="no-print bg-white rounded-2xl p-4 border border-stone-200 shadow-2xs space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Student selector */}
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
                      <optgroup key={cls.id} label={`${cls.icon} ${cls.name}`}>
                        {cls.members.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.name}
                          </option>
                        ))}
                      </optgroup>
                    ) : null
                  )}
                  <option value="__custom__">✏️ Escribir otro nombre...</option>
                </select>
              </div>

              {/* Editable Student Name (for full name & surnames) */}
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

              {/* Editable School Name */}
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

              {/* Editable Teacher Name (defaults to Adrián Jiménez Maíllo) */}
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

            {/* Optional Clean Toggles */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-bold text-slate-600">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={fillSignature}
                  onChange={(e) => setFillSignature(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                <span>Rellenar también la firma del alumno (si no, queda libre para firmar a mano)</span>
              </label>

              {school.logoDataUrl && (
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeSchoolLogo}
                    onChange={(e) => setIncludeSchoolLogo(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                  <span>Estampar escudo personalizado del colegio</span>
                </label>
              )}
            </div>
          </div>

          {renderError && (
            <div className="no-print p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700 text-center">
              {renderError}
            </div>
          )}

          {/* Live Authentic Diploma Canvas (A4 Landscape 2000x1414) */}
          <div
            id="diploma-print-sheet"
            className="bg-white rounded-2xl p-2 sm:p-3 shadow-md border border-amber-200/90 flex items-center justify-center"
          >
            <canvas
              ref={canvasRef}
              className="w-full h-auto max-h-[46vh] object-contain rounded-xl shadow-xs"
            />
          </div>
        </div>

        {/* Always-Visible Download & Print Footer Bar */}
        <div className="no-print px-5 sm:px-6 py-3.5 bg-white border-t border-stone-200 flex flex-wrap items-center justify-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="px-6 py-3 rounded-2xl text-white font-black text-sm sm:text-base shadow-lg flex items-center gap-2 transition hover:brightness-110 active:scale-[0.99] cursor-pointer"
            style={{ backgroundColor: 'var(--school-primary)' }}
          >
            <Download className="w-5 h-5 text-amber-300" />
            <span>Descargar Diploma (PNG alta calidad)</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm sm:text-base shadow-md flex items-center gap-2 transition active:scale-[0.99] cursor-pointer"
          >
            <Printer className="w-5 h-5" />
            <span>Imprimir / Guardar PDF (A4)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
