import React, { useState, useEffect } from 'react';
import { Sparkles, School, RotateCcw, Lock } from 'lucide-react';
import { SCHOOL_THEMES } from '../data/avatars';
import SchoolLogoUploader from './SchoolLogoUploader';
import SlideDrawer from './SlideDrawer';

export default function SchoolSetupModal({
  isOpen,
  isWelcome = false,
  school,
  onClose,
  onSave,
  onStartDemo,
  onRequestNewYearReset,
}) {
  const [name, setName] = useState(school.name);
  const [city, setCity] = useState(school.city || '');
  const [logoDataUrl, setLogoDataUrl] = useState(school.logoDataUrl || null);
  const [themeId, setThemeId] = useState(school.themeId || 'forest');
  const [co2GramsPerKm, setCo2GramsPerKm] = useState(
    String(Math.round((Number(school.co2Factor) || 0.12) * 1000))
  );
  const [teacherPin, setTeacherPin] = useState(school.teacherPin || '12345');
  const [targetDate, setTargetDate] = useState(school.targetDate || '');
  const [cooperativeOnlyDisplay, setCooperativeOnlyDisplay] = useState(
    Boolean(school.cooperativeOnlyDisplay)
  );

  useEffect(() => {
    if (isOpen) {
      setName(school.name);
      setCity(school.city || '');
      setLogoDataUrl(school.logoDataUrl || null);
      setThemeId(school.themeId || 'forest');
      setCo2GramsPerKm(String(Math.round((Number(school.co2Factor) || 0.12) * 1000)));
      setTeacherPin(school.teacherPin || '12345');
      setTargetDate(school.targetDate || '');
      setCooperativeOnlyDisplay(Boolean(school.cooperativeOnlyDisplay));
    }
  }, [isOpen, school]);

  if (!isOpen) return null;

  const buildPatch = () => {
    const grams = Math.max(10, Math.min(500, parseInt(co2GramsPerKm, 10) || 120));
    return {
      name: name.trim() || 'Nuestro Centro Escolar',
      city: city.trim(),
      logoDataUrl,
      themeId,
      co2Factor: Math.round((grams / 1000) * 10000) / 10000,
      teacherPin: teacherPin.trim() || '12345',
      targetDate,
      cooperativeOnlyDisplay,
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(buildPatch());
    onClose();
  };

  const formBody = (
    <form onSubmit={handleSubmit} className="space-y-5">
      {isWelcome && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-bold text-emerald-950">
          Todo se guarda automáticamente en este dispositivo (sin registros ni servidores). Podéis subir el escudo de vuestro colegio, crear vuestras clases de 25 alumnos y sumar kilómetros desde Madrid (Km 0) hasta Santiago con vueltas infinitas.
        </div>
      )}

      {/* Custom School Logo Uploader */}
      <div>
        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
          Logo o escudo personalizado del colegio
        </label>
        <SchoolLogoUploader
          logoDataUrl={logoDataUrl}
          onChangeLogo={setLogoDataUrl}
          compact={isWelcome}
        />
      </div>

      {/* Name & Town */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-extrabold text-slate-600 mb-1">
            Nombre del centro educativo
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. CEIP Sierra Norte"
            required
            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-stone-200 bg-white focus:border-emerald-600 focus:outline-none text-sm font-bold"
          />
        </div>
        <div>
          <label className="block text-xs font-extrabold text-slate-600 mb-1">
            Localidad / Ciudad
          </label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Ej. Madrid, León, Vigo..."
            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-stone-200 bg-white focus:border-emerald-600 focus:outline-none text-sm font-bold"
          />
        </div>
      </div>

      {/* School Color Theme */}
      <div>
        <label className="block text-xs font-extrabold text-slate-600 mb-2">
          Color principal del colegio (también personaliza la escena 3D)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {SCHOOL_THEMES.map((th) => (
            <button
              key={th.id}
              type="button"
              onClick={() => setThemeId(th.id)}
              className={`px-3 py-2.5 rounded-xl border-2 flex items-center gap-2 text-xs font-extrabold transition cursor-pointer ${
                themeId === th.id
                  ? 'border-slate-900 bg-white shadow-sm'
                  : 'border-stone-200 bg-white/70 hover:border-stone-300'
              }`}
            >
              <span
                className="w-5 h-5 rounded-full shrink-0 shadow-inner"
                style={{ backgroundColor: th.primary }}
              />
              <span className="truncate">{th.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* CO2 Grams/km & Target Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-extrabold text-slate-600 mb-1">
            Consumo medio por kilómetro (g CO₂/km)
          </label>
          <div className="relative">
            <input
              type="number"
              step="5"
              min="10"
              max="500"
              value={co2GramsPerKm}
              onChange={(e) => setCo2GramsPerKm(e.target.value)}
              className="w-full pl-3.5 pr-14 py-2.5 rounded-xl border-2 border-stone-200 bg-white focus:border-emerald-600 focus:outline-none text-sm font-bold"
            />
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-400">
              g/km
            </span>
          </div>
          <p className="text-[11px] font-semibold text-slate-400 mt-1">
            Recomendado: 120 g/km (visible para que el alumnado calcule el CO₂ ahorrado).
          </p>
        </div>
        <div>
          <label className="block text-xs font-extrabold text-slate-600 mb-1">
            Fecha objetivo del proyecto
          </label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-stone-200 bg-white focus:border-emerald-600 focus:outline-none text-sm font-bold"
          />
        </div>
      </div>

      {/* Teacher Area Password (only editable inside Settings, never revealed on student welcome!) */}
      {!isWelcome && (
        <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-2">
          <label className="block text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-amber-600" />
            <span>Contraseña del Área Docente</span>
          </label>
          <input
            type="text"
            value={teacherPin}
            onChange={(e) => setTeacherPin(e.target.value)}
            placeholder="12345"
            maxLength={24}
            className="w-full px-3.5 py-2 rounded-xl border-2 border-stone-200 bg-[#FAF7F0] focus:bg-white focus:border-emerald-600 focus:outline-none text-sm font-extrabold tracking-wider"
          />
          <p className="text-[11px] font-semibold text-slate-500">
            Protege los datos individuales del alumnado, el solucionario de CO₂ salvado, las clases y los diplomas (por defecto: 12345).
          </p>
        </div>
      )}

      {/* Cooperative Non-Competitive Display Toggle */}
      <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-stone-200 cursor-pointer">
        <input
          type="checkbox"
          checked={cooperativeOnlyDisplay}
          onChange={(e) => setCooperativeOnlyDisplay(e.target.checked)}
          className="mt-1 w-4 h-4 accent-emerald-600 rounded"
        />
        <div>
          <div className="text-xs sm:text-sm font-extrabold text-slate-800">
            Modo ultracooperativo (mostrar estrellas en vez de km individuales en las tarjetas)
          </div>
          <div className="text-[11px] font-semibold text-slate-500">
            Evita cualquier comparación numérica incluso cuando proyectes el Área Docente en clase.
          </div>
        </div>
      </label>

      {/* Dedicated New School Year / Start From Scratch Section */}
      {!isWelcome && onRequestNewYearReset && (
        <div className="p-4 rounded-2xl bg-red-50/70 border border-red-200 space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-red-700">
                Nuevo curso escolar u otro centro
              </p>
              <p className="text-xs font-semibold text-red-950/80 mt-0.5">
                ¿Empieza un nuevo año con otros alumnos o quieres usar la web en otro colegio? Reinicia solo los km o borra todo para empezar desde cero.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestNewYearReset();
              }}
              className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs flex items-center gap-1.5 shrink-0 transition cursor-pointer shadow-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Empezar de cero</span>
            </button>
          </div>
        </div>
      )}

      {/* Footer Buttons */}
      <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
        {isWelcome && onStartDemo && (
          <button
            type="button"
            onClick={() => {
              onStartDemo(buildPatch());
              onClose();
            }}
            className="px-4 py-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-extrabold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer mr-auto"
          >
            <Sparkles className="w-4 h-4" />
            <span>Probar con datos de ejemplo</span>
          </button>
        )}
        {!isWelcome && (
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-stone-200/80 hover:bg-stone-200 text-slate-700 font-extrabold text-sm cursor-pointer"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          className="px-6 py-3 rounded-xl text-white font-black text-sm shadow-md cursor-pointer"
          style={{ backgroundColor: 'var(--school-primary)' }}
        >
          {isWelcome ? 'Empezar desde Madrid (Km 0)' : 'Guardar configuración'}
        </button>
      </div>
    </form>
  );

  if (isWelcome) {
    return (
      <div className="fixed inset-0 z-[1000] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-[#FAF7F0] rounded-3xl max-w-xl w-full shadow-2xl border border-stone-200 overflow-hidden my-auto">
          <div
            className="px-6 py-5 text-white flex items-center gap-3"
            style={{ backgroundColor: 'var(--school-primary)' }}
          >
            <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
              <School className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                Bienvenidos al Camino de Santiago Escolar
              </p>
              <h3 className="font-display text-2xl font-bold leading-tight">
                Personaliza tu colegio en 20 segundos
              </h3>
            </div>
          </div>
          <div className="p-6 max-h-[78vh] overflow-y-auto custom-scroll">{formBody}</div>
        </div>
      </div>
    );
  }

  return (
    <SlideDrawer
      isOpen={isOpen}
      title="Configuración del colegio"
      subtitle="Escudo, g CO₂/km, contraseña docente y nuevo curso"
      icon={<School className="w-6 h-6" />}
      onClose={onClose}
    >
      {formBody}
    </SlideDrawer>
  );
}
