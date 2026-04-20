import { toJpeg } from 'html-to-image';
import { jsPDF } from 'jspdf';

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

export function getPdfPageSize(sourceWidth, sourceHeight, maxPortraitHeight = 297) {
  const aspectRatio = sourceWidth / sourceHeight;

  return {
    width: maxPortraitHeight * aspectRatio,
    height: maxPortraitHeight,
  };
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

export async function exportNodeAsPdf(node, filename) {
  ensureNode(node);

  const dataUrl = await nodeToAssetDataUrl(node);
  const sourceWidth = node.scrollWidth || node.offsetWidth;
  const sourceHeight = node.scrollHeight || node.offsetHeight;
  const pageSize = getPdfPageSize(sourceWidth, sourceHeight);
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
