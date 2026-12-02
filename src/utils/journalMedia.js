/**
 * IndexedDB media storage + client-side JPEG optimizer for the Instagram-style
 * "Diario del Camino" photo journal.
 *
 * Why IndexedDB instead of localStorage?
 * localStorage is capped at ~5 MB per origin, whereas IndexedDB safely stores
 * hundreds of compressed classroom photos (100 % local, 100 % free, zero server).
 */

const DB_NAME = 'camino_santiago_journal_media_v1';
const DB_VERSION = 1;
const STORE_NAME = 'photos';

// In-memory fallback if IndexedDB is blocked in restricted private windows
const memoryFallback = new Map();

function openMediaDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

export async function saveJournalPhoto(photoId, dataUrl) {
  if (!photoId || !dataUrl) return;
  memoryFallback.set(photoId, dataUrl);
  try {
    const db = await openMediaDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(dataUrl, photoId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback remains in memory for the active session
  }
}

export async function getJournalPhoto(photoId) {
  if (!photoId) return null;
  if (memoryFallback.has(photoId)) return memoryFallback.get(photoId);
  try {
    const db = await openMediaDb();
    const result = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(photoId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (result) memoryFallback.set(photoId, result);
    return result;
  } catch {
    return memoryFallback.get(photoId) || null;
  }
}

export async function deleteJournalPhoto(photoId) {
  if (!photoId) return;
  memoryFallback.delete(photoId);
  try {
    const db = await openMediaDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(photoId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore cleanup errors
  }
}

export async function clearAllJournalPhotos() {
  memoryFallback.clear();
  try {
    const db = await openMediaDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore cleanup errors
  }
}

export async function exportJournalMediaMap(photoIds = []) {
  const uniqueIds = Array.from(new Set(photoIds.filter(Boolean)));
  const mediaMap = {};
  for (const id of uniqueIds) {
    const dataUrl = await getJournalPhoto(id);
    if (dataUrl) {
      mediaMap[id] = dataUrl;
    }
  }
  return mediaMap;
}

export async function restoreJournalMediaMap(mediaMap = {}) {
  if (!mediaMap || typeof mediaMap !== 'object') return;
  const entries = Object.entries(mediaMap);
  for (const [id, dataUrl] of entries) {
    if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/')) {
      await saveJournalPhoto(id, dataUrl);
    }
  }
}

/**
 * Compresses & resizes any uploaded photo (JPG, PNG, WEBP, HEIC-decoded-by-browser)
 * proportionally to fit within maxSize (default 1080 px) as crisp JPEG (~70-130 KB).
 */
export function optimizeJournalPhoto(file, maxSize = 1080, quality = 0.8) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No se ha seleccionado ninguna fotografía.'));
      return;
    }

    if (!file.type.startsWith('image/')) {
      reject(new Error('El archivo debe ser una fotografía (JPG, PNG o WEBP).'));
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      reject(new Error('La foto supera los 15 MB. Selecciona una imagen más ligera.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la fotografía seleccionada.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('No se pudo abrir esta imagen. Prueba con JPG o PNG.'));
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
            reject(new Error('No se pudo procesar la fotografía en este navegador.'));
            return;
          }

          // White background for transparent PNGs converted to JPEG
          ctx.fillStyle = '#FAF7F0';
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, targetW, targetH);

          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve({
            dataUrl,
            width: targetW,
            height: targetH,
            approxKb: Math.max(1, Math.round((dataUrl.length * 0.75) / 1024)),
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

/**
 * Center-crops and compresses a student's uploaded pilgrim drawing or photo
 * into a lightweight crisp square (256x256 JPEG ~18-35 KB) safe for localStorage & JSON backups.
 */
export function optimizeAvatarDrawing(file, size = 256, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No se ha seleccionado ninguna imagen.'));
      return;
    }

    const isImage = file.type.startsWith('image/') || /\.svg$/i.test(file.name || '');
    if (!isImage) {
      reject(new Error('Sube una imagen o dibujo en formato JPG, PNG, WEBP o SVG.'));
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      reject(new Error('La imagen supera los 12 MB. Elige un archivo más ligero.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('No se pudo abrir esta imagen. Prueba con JPG o PNG.'));
      img.onload = () => {
        try {
          const naturalW = img.naturalWidth || img.width || size;
          const naturalH = img.naturalHeight || img.height || size;
          const side = Math.min(naturalW, naturalH);
          const sx = Math.max(0, Math.round((naturalW - side) / 2));
          const sy = Math.max(0, Math.round((naturalH - side) / 2));

          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('No se pudo inicializar el lienzo de recorte.'));
            return;
          }

          ctx.fillStyle = '#FAF7F0';
          ctx.fillRect(0, 0, size, size);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);

          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve({
            dataUrl,
            width: size,
            height: size,
            approxKb: Math.max(1, Math.round((dataUrl.length * 0.75) / 1024)),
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

function svgToDataUrl(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

/**
 * Pure offline vector illustrations for pilot/demo journal posts
 * (zero external URLs, zero emojis, instant crisp rendering).
 */
export function getSampleArtworkByKey(key) {
  if (key === 'sample_reciclaje') {
    return svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#DDF4FF"/>
            <stop offset="100%" stop-color="#FAF7F0"/>
          </linearGradient>
        </defs>
        <rect width="800" height="600" fill="url(#sky)"/>
        <circle cx="670" cy="110" r="52" fill="#FDE047" opacity="0.9"/>
        <ellipse cx="180" cy="110" rx="70" ry="26" fill="#FFFFFF" opacity="0.9"/>
        <ellipse cx="230" cy="118" rx="54" ry="20" fill="#FFFFFF" opacity="0.9"/>
        <rect y="420" width="800" height="180" fill="#D5E8D4"/>
        <rect y="405" width="800" height="22" fill="#E6D5B8"/>
        <!-- Yellow bin (envases) -->
        <g transform="translate(135,220)">
          <rect x="12" y="42" width="136" height="190" rx="18" fill="#F4B915" stroke="#854D0E" stroke-width="6"/>
          <rect x="4" y="20" width="152" height="34" rx="12" fill="#FACC15" stroke="#854D0E" stroke-width="6"/>
          <rect x="44" y="8" width="72" height="16" rx="8" fill="#CA8A04" stroke="#854D0E" stroke-width="5"/>
          <circle cx="80" cy="136" r="34" fill="#FFFDF5" opacity="0.9"/>
          <path d="M80 112 L94 134 H66 Z M66 146 L80 160 L94 146" fill="none" stroke="#854D0E" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="80" y="208" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="800" fill="#713F12">ENVASES</text>
        </g>
        <!-- Blue bin (papel) -->
        <g transform="translate(320,220)">
          <rect x="12" y="42" width="136" height="190" rx="18" fill="#2563EB" stroke="#1E3A8A" stroke-width="6"/>
          <rect x="4" y="20" width="152" height="34" rx="12" fill="#3B82F6" stroke="#1E3A8A" stroke-width="6"/>
          <rect x="44" y="8" width="72" height="16" rx="8" fill="#1D4ED8" stroke="#1E3A8A" stroke-width="5"/>
          <circle cx="80" cy="136" r="34" fill="#EFF6FF" opacity="0.95"/>
          <rect x="64" y="116" width="32" height="40" rx="4" fill="none" stroke="#1E40AF" stroke-width="5"/>
          <line x1="71" y1="128" x2="89" y2="128" stroke="#1E40AF" stroke-width="4" stroke-linecap="round"/>
          <line x1="71" y1="140" x2="89" y2="140" stroke="#1E40AF" stroke-width="4" stroke-linecap="round"/>
          <text x="80" y="208" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="800" fill="#FFFFFF">PAPEL</text>
        </g>
        <!-- Green bin (vidrio / eco) -->
        <g transform="translate(505,220)">
          <rect x="12" y="42" width="136" height="190" rx="18" fill="#1F7A4D" stroke="#14532D" stroke-width="6"/>
          <rect x="4" y="20" width="152" height="34" rx="12" fill="#2E9E66" stroke="#14532D" stroke-width="6"/>
          <rect x="44" y="8" width="72" height="16" rx="8" fill="#166534" stroke="#14532D" stroke-width="5"/>
          <circle cx="80" cy="136" r="34" fill="#ECFDF5" opacity="0.95"/>
          <path d="M64 152 C64 126 84 114 98 118 C98 136 86 154 64 152 Z" fill="#22C55E" stroke="#14532D" stroke-width="4"/>
          <text x="80" y="208" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="800" fill="#FFFFFF">VIDRIO</text>
        </g>
        <!-- Banner badge -->
        <rect x="190" y="492" width="420" height="58" rx="29" fill="#15402E"/>
        <text x="400" y="529" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="800" fill="#FDE047">PATIO LIMPIO · RESIDUOS CERO</text>
      </svg>
    `);
  }

  if (key === 'sample_recorrido') {
    return svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
        <defs>
          <linearGradient id="msky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#93C5FD"/>
            <stop offset="65%" stop-color="#FEF3C7"/>
            <stop offset="100%" stop-color="#FDE68A"/>
          </linearGradient>
        </defs>
        <rect width="800" height="600" fill="url(#msky)"/>
        <circle cx="145" cy="125" r="54" fill="#FBBF24"/>
        <!-- Sierra mountains -->
        <polygon points="0,370 180,210 370,370" fill="#64748B" opacity="0.7"/>
        <polygon points="240,370 480,170 720,370" fill="#475569" opacity="0.82"/>
        <polygon points="480,170 432,212 465,222 486,204 510,224 532,212" fill="#F8FAFC"/>
        <!-- Green hills & winding bike path -->
        <path d="M0,360 Q220,310 430,360 T800,345 L800,600 L0,600 Z" fill="#4D9A5E"/>
        <path d="M280,600 C330,490 420,450 510,365 L565,365 C485,455 440,505 465,600 Z" fill="#E9D6B0"/>
        <path d="M372,590 C395,500 465,455 538,370" fill="none" stroke="#F4B915" stroke-width="6" stroke-dasharray="18 14" stroke-linecap="round"/>
        <!-- Pine trees -->
        <g transform="translate(80,315)">
          <rect x="26" y="72" width="14" height="36" fill="#6B4423"/>
          <polygon points="33,0 0,58 66,58" fill="#1F5E43"/>
          <polygon points="33,26 -4,80 70,80" fill="#246F4F"/>
        </g>
        <g transform="translate(650,300)">
          <rect x="28" y="82" width="16" height="40" fill="#6B4423"/>
          <polygon points="36,0 0,66 72,66" fill="#1F5E43"/>
          <polygon points="36,30 -6,92 78,92" fill="#246F4F"/>
        </g>
        <!-- Stylized bicycle -->
        <g transform="translate(275,380)">
          <circle cx="55" cy="110" r="42" fill="none" stroke="#1E293B" stroke-width="10"/>
          <circle cx="55" cy="110" r="10" fill="#F4B915"/>
          <circle cx="195" cy="110" r="42" fill="none" stroke="#1E293B" stroke-width="10"/>
          <circle cx="195" cy="110" r="10" fill="#F4B915"/>
          <path d="M55,110 L115,52 L176,52 L126,110 Z" fill="none" stroke="#2563EB" stroke-width="9" stroke-linejoin="round"/>
          <line x1="176" y1="52" x2="195" y2="110" stroke="#2563EB" stroke-width="9" stroke-linecap="round"/>
          <line x1="100" y1="42" x2="128" y2="42" stroke="#1E293B" stroke-width="9" stroke-linecap="round"/>
          <line x1="168" y1="36" x2="194" y2="36" stroke="#1E293B" stroke-width="9" stroke-linecap="round"/>
          <line x1="176" y1="52" x2="176" y2="36" stroke="#1E293B" stroke-width="8"/>
        </g>
        <!-- Signpost -->
        <g transform="translate(565,425)">
          <rect x="44" y="18" width="14" height="90" fill="#6B4423"/>
          <rect x="8" y="8" width="94" height="46" rx="10" fill="#1D4ED8" stroke="#1E3A8A" stroke-width="4"/>
          <path d="M26,31 H74 M58,18 L74,31 L58,44" fill="none" stroke="#F4B915" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </svg>
    `);
  }

  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#DCFCE7"/>
          <stop offset="100%" stop-color="#FAF7F0"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#nsky)"/>
      <path d="M0,410 Q260,360 520,405 T800,385 L800,600 L0,600 Z" fill="#86EFAC" opacity="0.55"/>
      <path d="M0,455 Q300,425 580,460 T800,445 L800,600 L0,600 Z" fill="#4ADE80" opacity="0.55"/>
      <!-- Camino stone milestone (mojón) -->
      <g transform="translate(305,150)">
        <path d="M35,340 L48,58 C50,24 140,24 142,58 L155,340 Z" fill="#CBD5E1" stroke="#475569" stroke-width="7"/>
        <rect x="54" y="88" width="82" height="82" rx="12" fill="#1D4ED8" stroke="#1E3A8A" stroke-width="5"/>
        <!-- Scallop lines -->
        <path d="M95,152 L68,112 M95,152 L82,106 M95,152 L95,104 M95,152 L108,106 M95,152 L122,112" stroke="#F4B915" stroke-width="6" stroke-linecap="round"/>
        <!-- Yellow arrow -->
        <path d="M62,216 H124 M104,198 L126,216 L104,234" fill="none" stroke="#F4B915" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="95" y="294" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="900" fill="#334155">CAMINO</text>
      </g>
      <!-- Botanical oak leaves -->
      <g transform="translate(115,245) rotate(-18)">
        <path d="M40,140 C10,110 8,55 40,15 C72,55 70,110 40,140 Z" fill="#F59E0B" stroke="#92400E" stroke-width="5"/>
        <line x1="40" y1="28" x2="40" y2="155" stroke="#92400E" stroke-width="5" stroke-linecap="round"/>
      </g>
      <g transform="translate(590,235) rotate(16)">
        <path d="M40,140 C10,110 8,55 40,15 C72,55 70,110 40,140 Z" fill="#16A34A" stroke="#14532D" stroke-width="5"/>
        <line x1="40" y1="28" x2="40" y2="155" stroke="#14532D" stroke-width="5" stroke-linecap="round"/>
      </g>
    </svg>
  `);
}

export function createSampleJournalPosts() {
  const now = Date.now();
  const hour = 3600000;
  return [
    {
      id: 'jpost_demo_1',
      createdAt: new Date(now - 3 * hour).toISOString(),
      studentId: 'stu_7',
      authorLabel: 'Martina',
      classNameLabel: '4.º Primaria A',
      avatarId: 'aqua',
      category: 'reciclaje',
      caption:
        'Hoy antes de empezar el recreo separamos todos los envases, el papel y los restos orgánicos del patio. Cada gesto suma tanto como nuestros pasos hacia Santiago.',
      milestoneName: 'Cercedilla',
      kmAtPost: 66.5,
      lapAtPost: 1,
      photoId: null,
      sampleArtKey: 'sample_reciclaje',
      approved: true,
      pinned: true,
      reactions: { camino: 4, eco: 6, inspira: 3 },
    },
    {
      id: 'jpost_demo_2',
      createdAt: new Date(now - 26 * hour).toISOString(),
      studentId: 'stu_11',
      authorLabel: 'Emma',
      classNameLabel: '5.º Primaria A',
      avatarId: 'amber',
      category: 'recorrido',
      caption:
        'Llegamos al colegio en bicicleta por el carril bici del parque. Hacía fresquito al amanecer, pero llegamos con muchísima energía para clase de Matemáticas.',
      milestoneName: 'Cercedilla',
      kmAtPost: 54.5,
      lapAtPost: 1,
      photoId: null,
      sampleArtKey: 'sample_recorrido',
      approved: true,
      pinned: false,
      reactions: { camino: 5, eco: 4, inspira: 4 },
    },
    {
      id: 'jpost_demo_3',
      createdAt: new Date(now - 52 * hour).toISOString(),
      studentId: 'stu_1',
      authorLabel: 'Lucía',
      classNameLabel: '3.º Primaria A',
      avatarId: 'minty',
      category: 'naturaleza',
      caption:
        'En nuestra caminata observamos hojas de roble y dibujamos nuestra propia flecha amarilla del Camino para decorar la entrada del aula.',
      milestoneName: 'Puerta del Sol',
      kmAtPost: 18,
      lapAtPost: 1,
      photoId: null,
      sampleArtKey: 'sample_naturaleza',
      approved: true,
      pinned: false,
      reactions: { camino: 3, eco: 3, inspira: 5 },
    },
  ];
}
