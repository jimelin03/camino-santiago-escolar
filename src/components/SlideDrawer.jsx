import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export default function SlideDrawer({ isOpen, title, subtitle, icon, onClose, widthClass = 'max-w-xl', children }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex justify-end bg-slate-950/50 backdrop-blur-[2px]">
      {/* Backdrop click closes */}
      <div className="flex-1" onClick={onClose} aria-hidden="true" />

      {/* Right Slide-Over Panel */}
      <aside
        className={`animate-slide-in-right relative w-full ${widthClass} bg-[#FAF7F0] h-full shadow-2xl border-l border-stone-200 flex flex-col`}
      >
        <div
          className="px-6 py-5 text-white flex items-center justify-between gap-3 shrink-0"
          style={{ backgroundColor: 'var(--school-primary)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            {icon && (
              <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
                {icon}
              </div>
            )}
            <div className="min-w-0">
              {subtitle && (
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 truncate">
                  {subtitle}
                </p>
              )}
              <h3 className="font-display text-2xl font-bold leading-tight truncate">{title}</h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer shrink-0"
            aria-label="Cerrar panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scroll p-5 sm:p-6">{children}</div>
      </aside>
    </div>
  );
}
