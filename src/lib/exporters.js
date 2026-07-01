import { toJpeg } from 'html-to-image';
import { jsPDF } from 'jspdf';

const PRINT_SIZE_MM = {
  a5: { width: 148, height: 210 },
  a4: { width: 210, height: 297 },
  a3: { width: 297, height: 420 },
};
const EXPORT_FONT_CSS_URL =
  'https://fonts.googleapis.com/css2?family=Oxygen:wght@400;700&display=swap';
let cachedExportFontCssPromise;

function ensureNode(node) {
  if (!node) {
    throw new Error('A signage node is required for export.');
  }
}

export function triggerDownload(dataUrl, filename) {
  const anchor = document.createElement('a');
  anchor.href = dataUrl;
  anchor.download = filename;
  anchor.click();
}

export function getContainedDimensions(sourceWidth, sourceHeight, maxWidth, maxHeight) {
  const scale = Math.min(maxWidth / sourceWidth, maxHeight / sourceHeight);

  return {
    width: sourceWidth * scale,
    height: sourceHeight * scale,
  };
}

export function getPdfPageSize(printSize = 'a4') {
  return PRINT_SIZE_MM[printSize] || PRINT_SIZE_MM.a4;
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error('Unable to read font data.'));
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}

async function buildExplicitFontEmbedCss() {
  const cssResponse = await fetch(EXPORT_FONT_CSS_URL);
  const cssText = await cssResponse.text();
  const fontUrls = [...cssText.matchAll(/url\(([^)]+)\)/g)].map((match) =>
    match[1].replace(/^["']|["']$/g, ''),
  );

  let embeddedCss = cssText;

  for (const fontUrl of fontUrls) {
    const fontResponse = await fetch(fontUrl);
    const fontDataUrl = await blobToDataUrl(await fontResponse.blob());
    embeddedCss = embeddedCss.replace(fontUrl, fontDataUrl);
  }

  return embeddedCss;
}

async function getExportFontEmbedCss() {
  if (!cachedExportFontCssPromise) {
    cachedExportFontCssPromise = buildExplicitFontEmbedCss().catch((error) => {
      cachedExportFontCssPromise = undefined;
      throw error;
    });
  }

  return cachedExportFontCssPromise;
}

export async function nodeToAssetDataUrl(node) {
  ensureNode(node);

  return toJpeg(node, {
    pixelRatio: 4,
    quality: 1,
    backgroundColor: '#ffffff',
    cacheBust: true,
    fontEmbedCSS: await getExportFontEmbedCss(),
  });
}

export async function exportNodeAsJpg(node, filename) {
  const dataUrl = await nodeToAssetDataUrl(node);
  triggerDownload(dataUrl, filename);
}

export async function exportNodeAsPdf(node, filename, printSize = 'a4') {
  ensureNode(node);

  const dataUrl = await nodeToAssetDataUrl(node);
  const pageSize = getPdfPageSize(printSize);
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [pageSize.width, pageSize.height],
  });

  pdf.addImage(
    dataUrl,
    'JPEG',
    0,
    0,
    pageSize.width,
    pageSize.height,
    undefined,
    'FAST',
  );
  pdf.save(filename);
}

export function qrCanvasToDataUrl(canvas) {
  if (!canvas) {
    throw new Error('A QR canvas is required for export.');
  }

  return canvas.toDataURL('image/png');
}
