/**
 * Optimizes an uploaded school logo (PNG, JPG, WEBP, SVG) in-browser via an offscreen <canvas>.
 * Resizes proportionally to fit inside maxSize x maxSize (default 256x256) while preserving transparency,
 * returning a lightweight PNG Data URL safe for localStorage & JSON backups.
 */
export function optimizeLogoFile(file, maxSize = 256) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No se ha seleccionado ningún archivo.'));
      return;
    }

    const validTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
    const isSvgByExt = /\.svg$/i.test(file.name || '');
    if (!validTypes.includes(file.type) && !isSvgByExt) {
      reject(new Error('Formato no compatible. Sube una imagen PNG, JPG, WEBP o SVG.'));
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      reject(new Error('La imagen supera los 8 MB. Elige un archivo más ligero.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('La imagen parece estar dañada o no se pudo decodificar.'));
      img.onload = () => {
        try {
          const naturalW = img.naturalWidth || img.width || maxSize;
          const naturalH = img.naturalHeight || img.height || maxSize;

          const scale = Math.min(1, maxSize / Math.max(naturalW, naturalH));
          const targetW = Math.max(1, Math.round(naturalW * scale));
          const targetH = Math.max(1, Math.round(naturalH * scale));

          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('No se pudo inicializar el lienzo de optimización.'));
            return;
          }

          ctx.clearRect(0, 0, targetW, targetH);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, targetW, targetH);

          // PNG keeps full alpha transparency cleanly; falls back to JPEG only if huge
          let dataUrl = canvas.toDataURL('image/png');
          if (dataUrl.length > 140000 && file.type === 'image/jpeg') {
            dataUrl = canvas.toDataURL('image/jpeg', 0.86);
          }

          resolve({
            dataUrl,
            width: targetW,
            height: targetH,
            approxKb: Math.round((dataUrl.length * 0.75) / 1024),
          });
        } catch (err) {
          reject(err);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
