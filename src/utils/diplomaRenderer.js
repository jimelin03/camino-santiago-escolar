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
  const img = await loadImage('./diploma-template.jpg');
  cachedTemplateImg = img;
  return img;
}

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
 * Renders the official Diploma de Reconocimiento onto a crisp 2000 x 1414 px canvas.
 * - Cleanly hides the dashed "____________" when schoolName is filled so it looks factory-printed!
 * - Supports optional achievement subtitle (class / km / CO2), optional school crest, & custom teacher name.
 */
export async function renderDiplomaToCanvas(
  canvas,
  {
    schoolName = '',
    studentName = '',
    teacherName = DEFAULT_TEACHER_NAME,
    studentSignature = '',
    achievementLine = '',
    schoolLogoDataUrl = null,
    includeSchoolLogo = false,
  }
) {
  if (!canvas) return null;

  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback safely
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
  const inkWarm = '#4A3623';

  // 1. School Name: seamlessly cover the dashed line "____________" when schoolName is provided
  if (schoolName && schoolName.trim()) {
    ctx.save();
    ctx.fillStyle = '#F8F2E4';
    ctx.fillRect(W * 0.361, H * 0.421, W * 0.178, H * 0.017);
    ctx.restore();

    drawFittedText(
      ctx,
      schoolName.trim(),
      W * 0.4505,
      H * 0.4285,
      W * 0.176,
      36,
      19,
      (s) => `700 ${s}px "Playfair Display", Georgia, serif`,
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

  // 3. Optional discreet achievement line right below "el primer premio del Camino de Santiago Escolar"
  if (achievementLine && achievementLine.trim()) {
    drawFittedText(
      ctx,
      achievementLine.trim(),
      W * 0.5,
      H * 0.659,
      W * 0.46,
      25,
      16,
      (s) => `italic 600 ${s}px "Playfair Display", Georgia, serif`,
      '#6B533B'
    );
  }

  // 4. Teacher Name (preserve original PDF "Adrián Jiménez Maíllo" untouched unless edited)
  const trimmedTeacher = (teacherName || '').trim();
  if (trimmedTeacher !== DEFAULT_TEACHER_NAME) {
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

  // 5. Optional Student Signature above bottom-right "Alumno" line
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

  // 6. Optional Custom School Crest Badge neatly placed in the upper-left parchment corner
  if (includeSchoolLogo && schoolLogoDataUrl) {
    try {
      const logoImg = await loadImage(schoolLogoDataUrl);
      const badgeSize = 136;
      const cx = W * 0.145;
      const cy = H * 0.168;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, badgeSize / 2 + 8, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF7';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#C9953B';
      ctx.stroke();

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
      // Ignore invalid logo data URL
    }
  }

  return canvas;
}

export function sanitizeFilenameSegment(raw, fallback = 'Estudiante') {
  return (
    (raw || fallback)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 40) || fallback
  );
}

export function downloadCanvasAsDiplomaPng(canvas, studentName = 'Estudiante') {
  if (!canvas) return;
  const safeName = sanitizeFilenameSegment(studentName, 'Estudiante');
  const link = document.createElement('a');
  link.download = `Diploma_Camino_Santiago_${safeName}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
}
