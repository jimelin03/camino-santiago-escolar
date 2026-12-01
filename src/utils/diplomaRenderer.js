export const DIPLOMA_WIDTH = 2000;
export const DIPLOMA_HEIGHT = 1414;
export const DEFAULT_TEACHER_NAME = 'Adrián Jiménez Maíllo';

let cachedTemplateImg = null;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo cargar la imagen base del diploma.'));
    img.src = src;
  });
}

async function getTemplateImage() {
  if (cachedTemplateImg && cachedTemplateImg.complete && cachedTemplateImg.naturalWidth > 0) {
    return cachedTemplateImg;
  }
  // Relative URL works both locally and under GitHub Pages subpaths (base: './')
  const img = await loadImage('./diploma-template.jpg');
  cachedTemplateImg = img;
  return img;
}

/**
 * Fits text smoothly into maxWidth by stepping down fontSize until it fits cleanly.
 */
function drawFittedText(ctx, text, x, y, maxWidth, startSize, minSize, fontTemplate, fillStyle) {
  const clean = (text || '').trim();
  if (!clean) return;

  ctx.save();
  ctx.fillStyle = fillStyle;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  let size = startSize;
  ctx.font = fontTemplate(size);
  while (size > minSize && ctx.measureText(clean).width > maxWidth) {
    size -= 2;
    ctx.font = fontTemplate(size);
  }

  ctx.fillText(clean, x, y, maxWidth);
  ctx.restore();
}

/**
 * Renders the official Diploma de Reconocimiento onto the target HTMLCanvasElement
 * at full print resolution (2000 x 1414 px, A4 landscape aspect ratio).
 */
export async function renderDiplomaToCanvas(
  canvas,
  {
    schoolName = '',
    studentName = '',
    teacherName = DEFAULT_TEACHER_NAME,
    studentSignature = '',
    schoolLogoDataUrl = null,
    includeSchoolLogo = false,
  }
) {
  if (!canvas) return null;

  // Ensure Playfair Display is ready if loaded by the browser
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font API fallback
    }
  }

  const template = await getTemplateImage();
  const W = DIPLOMA_WIDTH;
  const H = DIPLOMA_HEIGHT;

  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(template, 0, 0, W, H);

  const inkDark = '#2B1D12';
  const inkWarm = '#3A2718';

  // 1. School Name right above the dashed blank between "El colegio" (0.358) and "otorga" (0.543)
  if (schoolName && schoolName.trim()) {
    drawFittedText(
      ctx,
      schoolName.trim(),
      W * 0.4505,
      H * 0.4225,
      W * 0.176,
      36,
      19,
      (s) => `600 ${s}px "Playfair Display", Georgia, serif`,
      inkDark
    );
  }

  // 2. Student Name prominently centered above the big golden horizontal line (y = 0.5675)
  if (studentName && studentName.trim()) {
    drawFittedText(
      ctx,
      studentName.trim(),
      W * 0.5,
      H * 0.543,
      W * 0.52,
      86,
      40,
      (s) => `italic 700 ${s}px "Playfair Display", Georgia, serif`,
      inkDark
    );
  }

  // 3. Teacher Name (keep original PDF "Adrián Jiménez Maíllo" untouched unless changed!)
  const trimmedTeacher = (teacherName || '').trim();
  if (trimmedTeacher !== DEFAULT_TEACHER_NAME) {
    // Softly mask original printed teacher name with exact matching parchment tone
    ctx.save();
    ctx.fillStyle = '#F9F3E5';
    ctx.fillRect(W * 0.172, H * 0.773, W * 0.194, H * 0.036);
    ctx.restore();

    if (trimmedTeacher) {
      drawFittedText(
        ctx,
        trimmedTeacher,
        W * 0.267,
        H * 0.799,
        W * 0.21,
        34,
        20,
        (s) => `600 ${s}px "Playfair Display", Georgia, serif`,
        inkWarm
      );
    }
  }

  // 4. Optional Student Signature / Class text above the bottom-right "Alumno" line (y = 0.761)
  if (studentSignature && studentSignature.trim()) {
    drawFittedText(
      ctx,
      studentSignature.trim(),
      W * 0.737,
      H * 0.748,
      W * 0.185,
      34,
      18,
      (s) => `italic 600 ${s}px "Playfair Display", Georgia, serif`,
      inkWarm
    );
  }

  // 5. Optional School Crest Badge neatly placed in the open upper-left parchment corner
  if (includeSchoolLogo && schoolLogoDataUrl) {
    try {
      const logoImg = await loadImage(schoolLogoDataUrl);
      const badgeSize = 136;
      const cx = W * 0.145;
      const cy = H * 0.168;

      ctx.save();
      // Subtle parchment/gold seal frame
      ctx.beginPath();
      ctx.arc(cx, cy, badgeSize / 2 + 8, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF7';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#C9953B';
      ctx.stroke();

      // Clip inside circle and draw logo proportionally
      ctx.beginPath();
      ctx.arc(cx, cy, badgeSize / 2 - 2, 0, Math.PI * 2);
      ctx.clip();

      const ratio = Math.min(
        (badgeSize - 14) / logoImg.naturalWidth,
        (badgeSize - 14) / logoImg.naturalHeight
      );
      const dw = logoImg.naturalWidth * ratio;
      const dh = logoImg.naturalHeight * ratio;
      ctx.drawImage(logoImg, cx - dw / 2, cy - dh / 2, dw, dh);
      ctx.restore();
    } catch {
      // Ignore if custom logo cannot be decoded
    }
  }

  return canvas;
}

/**
 * Triggers an immediate PNG download of the rendered diploma canvas.
 */
export function downloadCanvasAsDiplomaPng(canvas, studentName = 'Estudiante') {
  if (!canvas) return;
  const safeName = (studentName || 'Estudiante')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40) || 'Estudiante';

  const link = document.createElement('a');
  link.download = `Diploma_Camino_Santiago_${safeName}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
}
