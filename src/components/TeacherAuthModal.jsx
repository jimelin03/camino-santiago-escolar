import React, { useState, useEffect, useRef } from 'react';
import { X, Lock, ShieldCheck, Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function TeacherAuthModal({ isOpen, expectedPin = '12345', onClose, onUnlock }) {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setShowPin(false);
      setError('');
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanExpected = String(expectedPin || '12345').trim();
    if (pin.trim() === cleanExpected) {
      setError('');
      onUnlock();
      onClose();
    } else {
      setError('Contraseña incorrecta. Este apartado es exclusivo para el profesorado.');
      setPin('');
      inputRef.current?.focus();
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#FAF7F0] rounded-3xl max-w-md w-full shadow-2xl border border-stone-200 overflow-hidden">
        {/* Header */}
        <div
          className="px-6 py-5 text-white flex items-center justify-between gap-3"
          style={{ backgroundColor: 'var(--school-primary)' }}
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                Acceso privado
              </p>
              <h3 className="font-display text-2xl font-bold leading-tight">Área Docente</h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer"
            aria-label="Cerrar acceso docente"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-3.5 rounded-2xl bg-white border border-stone-200 text-xs font-semibold text-slate-600 flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Introduce la contraseña del profesorado para ver el <strong>CO₂ salvado y soluciones matemáticas</strong>, gestionar clases, pasar lista, consultar credenciales individuales y descargar diplomas.
            </span>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
              Contraseña docente
            </label>
            <div className="relative">
              <input
                ref={inputRef}
                type={showPin ? 'text' : 'password'}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Introduce la contraseña..."
                autoComplete="off"
                required
                className="w-full pl-4 pr-11 py-3 rounded-2xl border-2 border-stone-200 bg-white focus:border-emerald-600 focus:outline-none text-base font-extrabold tracking-widest text-slate-900"
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label={showPin ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-extrabold text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-stone-200/80 hover:bg-stone-200 text-slate-700 font-extrabold text-sm cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl text-white font-black text-sm shadow-md cursor-pointer transition hover:brightness-110"
              style={{ backgroundColor: 'var(--school-primary)' }}
            >
              Entrar al Área Docente
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
