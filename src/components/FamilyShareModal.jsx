import React, { useState, useEffect, useRef, useMemo } from 'react';
import QRCode from 'qrcode';
import {
  X,
  QrCode,
  Copy,
  Check,
  Download,
  ShieldCheck,
  ExternalLink,
  Smartphone,
} from 'lucide-react';
import { buildFamilyShareUrl, isLocalhostOrigin } from '../utils/familyShare';
import { formatNum } from '../utils/format';

export default function FamilyShareModal({ isOpen, school, derived, themePrimary, onClose }) {
  const qrCanvasRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [usePublicDomain, setUsePublicDomain] = useState(true);
  const [posterError, setPosterError] = useState('');

  const shareUrl = useMemo(
    () => buildFamilyShareUrl(school, derived, usePublicDomain),
    [school, derived, usePublicDomain]
  );

  const isLocal = isLocalhostOrigin();

  useEffect(() => {
    if (!isOpen || !qrCanvasRef.current) return;
    setCopied(false);
    setPosterError('');

    QRCode.toCanvas(
      qrCanvasRef.current,
      shareUrl,
      {
        width: 196,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#15402E',
          light: '#FFFFFF',
        },
      },
      (err) => {
        if (err) setPosterError('No se pudo generar el código QR.');
      }
    );
  }, [isOpen, shareUrl]);

  if (!isOpen) return null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      // Fallback prompt-free selection copy
      const ta = document.createElement('textarea');
      ta.value = shareUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    }
  };

  /**
   * Generates a crisp printable hallway/WhatsApp QR poster (1200 x 1600 px PNG)
   * with school name, optional uploaded school logo, scannable QR, and live progress!
   */
  const handleDownloadPoster = async () => {
    try {
      const W = 1200;
      const H = 1600;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      // Warm Camino parchment background
      ctx.fillStyle = '#FAF7F0';
      ctx.fillRect(0, 0, W, H);

      // Decorative double border
      ctx.strokeStyle = themePrimary || '#1F5E43';
      ctx.lineWidth = 18;
      ctx.strokeRect(36, 36, W - 72, H - 72);
      ctx.strokeStyle = '#F4B915';
      ctx.lineWidth = 5;
      ctx.strokeRect(58, 58, W - 116, H - 116);

      // Top dark green header banner
      ctx.fillStyle = themePrimary || '#1F5E43';
      ctx.fillRect(62, 62, W - 124, 290);

      // Optional uploaded school logo in top center
      let titleY = 185;
      if (school.logoDataUrl) {
        try {
          const logoImg = await new Promise((res, rej) => {
            const im = new Image();
            im.onload = () => res(im);
            im.onerror = rej;
            im.src = school.logoDataUrl;
          });
          const r = 52;
          ctx.save();
          ctx.beginPath();
          ctx.arc(W / 2, 134, r + 6, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.lineWidth = 4;
          ctx.strokeStyle = '#F4B915';
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(W / 2, 134, r, 0, Math.PI * 2);
          ctx.clip();
          const sc = Math.min((r * 1.8) / logoImg.naturalWidth, (r * 1.8) / logoImg.naturalHeight);
          const dw = logoImg.naturalWidth * sc;
          const dh = logoImg.naturalHeight * sc;
          ctx.drawImage(logoImg, W / 2 - dw / 2, 134 - dh / 2, dw, dh);
          ctx.restore();
          titleY = 248;
        } catch {
          // Ignore invalid logo
        }
      }

      ctx.fillStyle = '#FDE047';
      ctx.textAlign = 'center';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('VISTA FAMILIAS · PROGRESO EN DIRECTO', W / 2, titleY - 40);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 54px sans-serif';
      ctx.fillText('El Camino de Santiago Escolar', W / 2, titleY + 18, W - 180);

      ctx.fillStyle = '#E2F5EB';
      ctx.font = '600 32px sans-serif';
      const schoolLine = school.city ? `${school.name} · ${school.city}` : school.name;
      ctx.fillText(schoolLine, W / 2, titleY + 72, W - 180);

      // High-res scannable QR card in center
      const qrSize = 560;
      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, shareUrl, {
        width: qrSize,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: { dark: '#15402E', light: '#FFFFFF' },
      });

      const qrBoxX = (W - (qrSize + 64)) / 2;
      const qrBoxY = 430;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E7E0D0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(qrBoxX, qrBoxY, qrSize + 64, qrSize + 64, 36);
      ctx.fill();
      ctx.stroke();
      ctx.drawImage(qrCanvas, qrBoxX + 32, qrBoxY + 32, qrSize, qrSize);

      // Live summary badge below QR
      ctx.fillStyle = '#18231D';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText('Escanea el código con la cámara de tu móvil', W / 2, 1140);

      ctx.fillStyle = '#475569';
      ctx.font = '600 30px sans-serif';
      ctx.fillText('Sigue desde casa por qué pueblo camina nuestro colegio', W / 2, 1195);

      // Metric Pill Box
      ctx.fillStyle = '#E9F6EF';
      ctx.strokeStyle = '#A7F3D0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(140, 1255, W - 280, 130, 28);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#15402E';
      ctx.font = 'bold 40px sans-serif';
      ctx.fillText(
        `${formatNum(derived.totalKm, 1)} km recorridos · Vuelta ${derived.journey.currentLap}`,
        W / 2,
        1315
      );
      ctx.fillStyle = '#047857';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(
        `Último hito alcanzado: ${derived.journey.currentMilestone.shortName}  ·  Meta: Santiago (680 km)`,
        W / 2,
        1360
      );

      // Footer note
      ctx.fillStyle = '#64748B';
      ctx.font = '600 22px sans-serif';
      ctx.fillText(
        'Enlace 100 % privado y cooperativo (sin nombres ni datos individuales de alumnos)',
        W / 2,
        1475
      );

      const link = document.createElement('a');
      link.download = 'Cartel_QR_Camino_Santiago_Familias.png';
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();
    } catch {
      setPosterError('No se pudo generar el cartel imprimible.');
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAF7F0] rounded-3xl max-w-3xl w-full shadow-2xl border border-stone-200 overflow-hidden my-auto">
        {/* Header */}
        <div
          className="px-6 py-4 text-white flex items-center justify-between gap-3"
          style={{ backgroundColor: 'var(--school-primary)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
              <QrCode className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                Compartir progreso real del colegio
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-bold leading-tight truncate">
                Enlace y QR «Vista Familias» (Solo lectura)
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer shrink-0"
            aria-label="Cerrar compartir familias"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto custom-scroll">
          {/* Privacy Assurance */}
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-xs font-semibold text-emerald-950">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <strong>100 % seguro para WhatsApp y el tablón del cole:</strong> este enlace lleva incrustado el progreso colectivo actual (<strong>{formatNum(derived.totalKm, 1)} km</strong>, Vuelta {derived.journey.currentLap}, hito <strong>{derived.journey.currentMilestone.shortName}</strong> y gráfica de 14 días). <strong>No incluye ningún nombre de alumno, ni datos individuales, ni la solución de CO₂.</strong>
            </div>
          </div>

          {/* QR + Live Preview Columns */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center bg-white rounded-3xl p-5 border border-stone-200 shadow-2xs">
            <div className="sm:col-span-5 flex flex-col items-center justify-center">
              <div className="p-2.5 rounded-2xl bg-white border-2 border-amber-300 shadow-sm inline-flex items-center justify-center">
                <canvas ref={qrCanvasRef} className="w-[196px] h-[196px] max-w-full block" />
              </div>
              <span className="mt-2 text-[11px] font-extrabold text-slate-500 flex items-center gap-1 text-center">
                <Smartphone className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Escaneable desde cualquier móvil</span>
              </span>
            </div>

            <div className="sm:col-span-7 space-y-3.5">
              <div>
                <h4 className="font-display text-lg font-bold text-slate-900">
                  Qué verán las familias al abrirlo
                </h4>
                <ul className="mt-1.5 space-y-1 text-xs font-semibold text-slate-600">
                  <li>· La pareja de peregrinos 3D en el tramo actual del colegio</li>
                  <li>· El mapa de España con el muñequito en el Km {formatNum(derived.journey.lapKm, 1)}</li>
                  <li>· El Mapa de Etapas con fichas educativas desbloqueadas</li>
                  <li>· El reto matemático ({Math.round((school.co2Factor || 0.12) * 1000)} g CO₂/km) para practicar en casa</li>
                </ul>
              </div>

              {isLocal && (
                <label className="flex items-center gap-2 text-[11px] font-bold text-amber-900 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={usePublicDomain}
                    onChange={(e) => setUsePublicDomain(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                  <span>Usar enlace público de internet (jimelin03.github.io)</span>
                </label>
              )}

              {/* Share URL Box */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  Enlace listo para enviar por WhatsApp o correo
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    onFocus={(e) => e.target.select()}
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-stone-200 bg-[#FAF7F0] text-[11px] font-mono text-slate-700"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className={`px-3.5 py-2 rounded-xl font-extrabold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                      copied
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {posterError && (
            <p className="text-xs font-bold text-red-600 text-center">{posterError}</p>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleDownloadPoster}
              className="px-5 py-3 rounded-2xl text-white font-black text-sm shadow-lg flex items-center gap-2 transition hover:brightness-110 cursor-pointer"
              style={{ backgroundColor: 'var(--school-primary)' }}
            >
              <Download className="w-4 h-4 text-amber-300" />
              <span>Descargar cartel QR para imprimir (PNG)</span>
            </button>

            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow-md flex items-center gap-2 transition"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Abrir vista previa</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
