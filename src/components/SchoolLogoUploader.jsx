import React, { useRef, useState } from 'react';
import { UploadCloud, RotateCcw, Image as ImageIcon, CheckCircle2, AlertCircle } from 'lucide-react';
import { optimizeLogoFile } from '../utils/imageOptimizer';
import { ScallopShellSvg } from './CaminoIcons';

export default function SchoolLogoUploader({ logoDataUrl, onChangeLogo, compact = false }) {
  const fileInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [meta, setMeta] = useState(null);
  const [error, setError] = useState('');

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    setProcessing(true);
    try {
      const optimized = await optimizeLogoFile(file, 256);
      onChangeLogo(optimized.dataUrl);
      setMeta({ width: optimized.width, height: optimized.height, kb: optimized.approxKb });
    } catch (err) {
      setError(err.message || 'No se pudo procesar la imagen.');
    } finally {
      setProcessing(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="space-y-2.5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`rounded-2xl border-2 border-dashed p-4 transition flex flex-col sm:flex-row items-center gap-4 ${
          dragging
            ? 'border-amber-400 bg-amber-50/70'
            : 'border-stone-300 bg-white hover:border-emerald-400'
        }`}
      >
        {/* Live Circular / Rounded Preview */}
        <div className="relative shrink-0">
          <div
            className={`${
              compact ? 'w-16 h-16' : 'w-20 h-20'
            } rounded-2xl bg-amber-50 border-2 border-amber-300 shadow-inner flex items-center justify-center overflow-hidden p-1.5`}
          >
            {logoDataUrl ? (
              <img
                src={logoDataUrl}
                alt="Escudo del colegio"
                className="w-full h-full object-contain rounded-xl"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-amber-600">
                <ScallopShellSvg size={32} />
                <span className="text-[9px] font-extrabold uppercase mt-0.5 text-amber-800">
                  Por defecto
                </span>
              </div>
            )}
          </div>
          {logoDataUrl && (
            <span
              className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow"
              title="Logo personalizado activo"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
            </span>
          )}
        </div>

        {/* Dropzone Copy & Actions */}
        <div className="flex-1 text-center sm:text-left min-w-0">
          <p className="text-sm font-extrabold text-slate-800 flex items-center justify-center sm:justify-start gap-1.5">
            <ImageIcon className="w-4 h-4 text-emerald-700" />
            <span>{logoDataUrl ? 'Logo oficial del colegio cargado' : 'Sube el escudo de tu colegio o un dibujo'}</span>
          </p>
          <p className="text-xs font-semibold text-slate-500 mt-0.5">
            Arrastra aquí una imagen <strong>PNG, JPG, WEBP o SVG</strong>. Se optimiza automáticamente a máx. 256×256 px conservando la transparencia.
          </p>

          {meta && logoDataUrl && (
            <p className="text-[11px] font-extrabold text-emerald-700 mt-1">
              ✓ Optimizado a {meta.width}×{meta.height} px ({meta.kb} KB en memoria local)
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={processing}
              className="px-3.5 py-2 rounded-xl text-white font-extrabold text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: 'var(--school-primary)' }}
            >
              <UploadCloud className="w-4 h-4" />
              <span>{processing ? 'Optimizando...' : logoDataUrl ? 'Cambiar imagen' : 'Elegir imagen'}</span>
            </button>

            {logoDataUrl && (
              <button
                type="button"
                onClick={() => {
                  onChangeLogo(null);
                  setMeta(null);
                  setError('');
                }}
                className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restablecer escudo</span>
              </button>
            )}
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = '';
          }}
        />
      </div>

      {error && (
        <div className="px-3.5 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
