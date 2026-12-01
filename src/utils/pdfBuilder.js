/**
 * Zero-dependency binary PDF 1.4 builder that packages one or many JPEG canvas images
 * into an exact full-bleed A4 Landscape PDF (841.89 x 595.28 pt = 297 x 210 mm),
 * PLUS a rock-solid clean hidden-iframe print helper (guaranteed 1 page per diploma, zero blank pages!).
 */

function dataUrlToUint8Array(dataUrl) {
  const base64 = dataUrl.split(',')[1];
  const binStr = atob(base64);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }
  return bytes;
}

/**
 * Builds a genuine multi-page A4 Landscape PDF Blob from an array of
 * { jpegDataUrl, width, height } page images.
 */
export function createA4LandscapePdfBlob(pages) {
  const enc = new TextEncoder();
  const pageW = 841.89; // 297 mm in PDF points
  const pageH = 595.28; // 210 mm in PDF points

  const parts = [];
  const offsets = [];
  let byteLength = 0;

  const pushStr = (str) => {
    const u8 = enc.encode(str);
    parts.push(u8);
    byteLength += u8.length;
  };
  const pushBytes = (u8) => {
    parts.push(u8);
    byteLength += u8.length;
  };

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  // Object layout:
  // 1 = Catalog
  // 2 = Pages
  // For each page i (0..N-1):
  //   imgObj = 3 + i*3
  //   contentObj = 4 + i*3
  //   pageObj = 5 + i*3
  const pageObjIds = pages.map((_, i) => 5 + i * 3);

  const startObj = (id) => {
    offsets[id] = byteLength;
    pushStr(`${id} 0 obj\n`);
  };

  // 1: Catalog
  startObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  startObj(2);
  pushStr(`<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>\nendobj\n`);

  // Pages
  pages.forEach((pg, i) => {
    const imgId = 3 + i * 3;
    const contentId = 4 + i * 3;
    const pageId = 5 + i * 3;
    const jpegBytes = dataUrlToUint8Array(pg.jpegDataUrl);

    // Image XObject
    startObj(imgId);
    pushStr(
      `<< /Type /XObject /Subtype /Image /Width ${pg.width} /Height ${pg.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
    );
    pushBytes(jpegBytes);
    pushStr('\nendstream\nendobj\n');

    // Content Stream (exact full-bleed A4 landscape fit)
    const content = `q\n${pageW.toFixed(2)} 0 0 ${pageH.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`;
    const contentBytes = enc.encode(content);
    startObj(contentId);
    pushStr(`<< /Length ${contentBytes.length} >>\nstream\n`);
    pushBytes(contentBytes);
    pushStr('endstream\nendobj\n');

    // Page Object
    startObj(pageId);
    pushStr(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
    );
  });

  // Cross-reference table
  const totalObjs = 2 + pages.length * 3;
  const xrefPos = byteLength;
  pushStr(`xref\n0 ${totalObjs + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (let id = 1; id <= totalObjs; id++) {
    pushStr(String(offsets[id]).padStart(10, '0') + ' 00000 n \n');
  }

  pushStr(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

  return new Blob(parts, { type: 'application/pdf' });
}

export function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Prints one or multiple diploma images via a clean dedicated hidden iframe so
 * Chrome / Safari / Firefox ALWAYS produce exact full-bleed A4 landscape pages
 * with ZERO extra blank pages and ZERO page-scroll interference!
 */
export function printDiplomaImagesClean(dataUrls) {
  const existing = document.getElementById('camino-print-iframe');
  if (existing) existing.remove();

  const iframe = document.createElement('iframe');
  iframe.id = 'camino-print-iframe';
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow.document;
  const imgsHtml = dataUrls
    .map(
      (src, idx) =>
        `<div class="page${idx === dataUrls.length - 1 ? ' last' : ''}"><img src="${src}" alt="Diploma ${idx + 1}" /></div>`
    )
    .join('');

  doc.open();
  doc.write(`<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>Diploma · El Camino de Santiago Escolar</title>
<style>
  @page {
    size: A4 landscape;
    margin: 0;
  }
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }
  html, body {
    width: 297mm;
    background: #ffffff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .page {
    width: 297mm;
    height: 210mm;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .page.last {
    page-break-after: auto;
    break-after: auto;
  }
  .page img {
    width: 297mm;
    height: 210mm;
    object-fit: cover;
    display: block;
  }
</style>
</head>
<body>${imgsHtml}</body>
</html>`);
  doc.close();

  const imgs = Array.from(doc.querySelectorAll('img'));
  Promise.all(
    imgs.map(
      (img) =>
        new Promise((res) => {
          if (img.complete) res();
          else {
            img.onload = res;
            img.onerror = res;
          }
        })
    )
  ).then(() => {
    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    }, 150);
  });
}
