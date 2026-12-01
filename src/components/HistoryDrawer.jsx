import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Download,
  Upload,
  FileSpreadsheet,
  RotateCcw,
  Trash2,
  Search,
  ShieldCheck,
  Footprints,
} from 'lucide-react';
import SlideDrawer from './SlideDrawer';
import { TRANSPORTS } from '../data/avatars';
import { formatNum, formatDateTime } from '../utils/format';
import { TransportSvg, ScopeSvg } from './CaminoIcons';

export default function HistoryDrawer({
  isOpen,
  onClose,
  entries,
  students,
  classes,
  co2Factor,
  onDeleteEntry,
  onExportCsv,
  onExportJson,
  onImportJson,
  onRequestReset,
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const studentMap = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);
  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const reversed = [...entries].reverse();
    if (!q) return reversed;

    return reversed.filter((entry) => {
      const names = (entry.studentIds || [])
        .map((id) => studentMap.get(id)?.name || '')
        .join(' ')
        .toLowerCase();
      const clsName = (classMap.get(entry.classId)?.name || '').toLowerCase();
      const note = (entry.note || '').toLowerCase();
      return names.includes(q) || clsName.includes(q) || note.includes(q);
    });
  }, [entries, searchQuery, studentMap, classMap]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      onImportJson(ev.target.result);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <SlideDrawer
      isOpen={isOpen}
      onClose={onClose}
      widthClass="max-w-2xl"
      subtitle="Historial, copias de seguridad y nuevo curso"
      title={`Diario del Peregrino (${entries.length})`}
      icon={<BookOpen className="w-5 h-5" />}
    >
      <div className="space-y-5">
        {/* Backup, Export & New School Year Toolbar Card */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-200 shadow-xs space-y-3">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-extrabold text-sm text-slate-900">
                Copias de seguridad sin servidores externos
              </h4>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                Todo se guarda en este navegador. Exporta un archivo JSON (incluye escudo, clases, alumnos y kilómetros) antes de empezar un nuevo curso o cambiar de ordenador.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={onExportJson}
              className="px-3 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 font-extrabold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
              title="Descargar copia de seguridad completa (colegio, logo, clases, perfiles y kilómetros)"
            >
              <Download className="w-4 h-4 text-sky-600 shrink-0" />
              <span>Exportar JSON</span>
            </button>

            <label
              className="px-3 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
              title="Cargar copia de seguridad desde otro ordenador"
            >
              <Upload className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Importar JSON</span>
              <input type="file" accept=".json" onChange={handleFileChange} className="hidden" />
            </label>

            <button
              type="button"
              onClick={onExportCsv}
              className="px-3 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-extrabold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Exportar CSV</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestReset();
              }}
              className="px-3 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-extrabold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>Empezar de cero</span>
            </button>
          </div>
        </div>

        {/* Entries List Card */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-200 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-lg font-bold text-slate-900">
                Registros realizados
              </h4>
              <p className="text-xs font-semibold text-slate-500">
                Pulsa la papelera para deshacer cualquier registro erróneo al instante.
              </p>
            </div>

            {entries.length > 0 && (
              <div className="relative w-full sm:w-56">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filtrar alumno, clase..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-stone-200 text-xs font-bold focus:border-emerald-600 focus:outline-none"
                />
              </div>
            )}
          </div>

          {filteredEntries.length === 0 ? (
            <div className="py-10 text-center text-slate-400">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-stone-100 text-slate-500 flex items-center justify-center mb-2">
                <Footprints className="w-6 h-6" />
              </div>
              <p className="font-extrabold text-slate-600 text-sm">
                {entries.length === 0
                  ? 'Todavía no hay registros en el diario.'
                  : 'Ningún registro coincide con tu búsqueda.'}
              </p>
              {entries.length === 0 && (
                <p className="text-xs font-semibold mt-1">
                  Pulsa «+ Registrar pasos» o toca cualquier alumno para empezar a caminar hacia Santiago.
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredEntries.map((entry) => {
                const names = (entry.studentIds || [])
                  .map((id) => studentMap.get(id)?.name)
                  .filter(Boolean);
                const cls = classMap.get(entry.classId);
                const trObj = TRANSPORTS.find((t) => t.id === entry.transport) || TRANSPORTS[0];
                const co2 = (Number(entry.km) || 0) * co2Factor;

                return (
                  <div
                    key={entry.id}
                    className="p-3.5 rounded-2xl border border-stone-200/80 bg-[#FCFBF7] hover:bg-amber-50/40 transition flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-extrabold text-xs sm:text-sm text-slate-900">
                          {names.length > 0
                            ? names.length <= 4
                              ? names.join(', ')
                              : `${names.slice(0, 3).join(', ')} y ${names.length - 3} más`
                            : cls
                              ? cls.name
                              : 'Aportación grupal'}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-stone-100 text-slate-700 text-[11px] font-bold inline-flex items-center gap-1">
                          <TransportSvg id={trObj.id} size={13} />
                          <span>{trObj.shortLabel}</span>
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold inline-flex items-center gap-1 ${
                            entry.scope === 'cole'
                              ? 'bg-emerald-50 text-emerald-800'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          <ScopeSvg id={entry.scope || 'cole'} size={11} />
                          <span>{entry.scope === 'cole' ? 'Al cole' : 'Fuera'}</span>
                        </span>
                      </div>

                      <div className="text-[11px] font-semibold text-slate-500">
                        {formatDateTime(entry.date)}
                        {cls && names.length > 0 ? ` · ${cls.name}` : ''}
                        {entry.note ? ` · «${entry.note}»` : ''}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <div className="font-black text-sm text-emerald-700">
                          +{formatNum(entry.km, 1)} km
                        </div>
                        <div className="text-[10px] font-bold text-emerald-600">
                          -{formatNum(co2, 2)} kg CO₂
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                        title="Deshacer este registro"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </SlideDrawer>
  );
}
