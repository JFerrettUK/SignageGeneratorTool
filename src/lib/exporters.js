import { toJpeg } from 'html-to-image';
import { jsPDF } from 'jspdf';

const PRINT_SIZE_MM = {
  a5: { width: 148, height: 210 },
  a4: { width: 210, height: 297 },
  a3: { width: 297, height: 420 },
};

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

export async function nodeToAssetDataUrl(node) {
  ensureNode(node);

  return toJpeg(node, {
    pixelRatio: 3,
    quality: 1,
    backgroundColor: '#ffffff',
    cacheBust: true,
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
