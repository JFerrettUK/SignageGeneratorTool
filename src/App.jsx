import { useId, useRef, useState } from 'react';
import ControlPanel from './components/ControlPanel';
import PreviewPanel from './components/PreviewPanel';
import QrCodeFigure from './components/QrCodeFigure';
import SignageCanvas from './components/SignageCanvas';
import {
  exportNodeAsJpg,
  exportNodeAsPdf,
  qrCanvasToDataUrl,
  triggerDownload,
} from './lib/exporters';
import { getQrPayload } from './lib/qr';
import { getValidationState } from './lib/validation';

function slugify(value, fallback) {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || fallback;
}

export default function App() {
  const [broadcastName, setBroadcastName] = useState('');
  const [broadcastId, setBroadcastId] = useState('');
  const [previewMode, setPreviewMode] = useState('custom');
  const [exportFormat, setExportFormat] = useState('pdf');
  const [touched, setTouched] = useState({
    broadcastName: false,
    broadcastId: false,
  });

  const customSignRef = useRef(null);
  const standardSignRef = useRef(null);
  const hiddenQrRef = useRef(null);
  const customHeadingId = useId();

  const validation = getValidationState({
    broadcastName,
    broadcastId,
  });
  const printSize = 'a4';
  const qrPayload = getQrPayload({
    broadcastName,
    broadcastId,
  });
  const qrPlaceholderText = 'QR appears once name and ID are valid.';

  const fieldProps = {
    broadcastName: {
      value: broadcastName,
      onChange: setBroadcastName,
      onBlur: () =>
        setTouched((current) => ({ ...current, broadcastName: true })),
    },
    broadcastId: {
      value: broadcastId,
      onChange: setBroadcastId,
      onBlur: () => setTouched((current) => ({ ...current, broadcastId: true })),
    },
  };

  async function downloadSignage(kind) {
    const isCustom = kind === 'custom';
    const targetRef = isCustom ? customSignRef : standardSignRef;

    if (!targetRef.current) {
      return;
    }

    const filename = isCustom
      ? `contacta-custom-signage-${slugify(
          broadcastName,
          'broadcast',
        )}-${printSize}.${exportFormat}`
      : `contacta-standard-signage-${printSize}.${exportFormat}`;

    if (exportFormat === 'pdf') {
      await exportNodeAsPdf(targetRef.current, filename, printSize);
      return;
    }

    await exportNodeAsJpg(targetRef.current, filename);
  }

  async function downloadQrCode() {
    const qrCanvas = hiddenQrRef.current?.querySelector('canvas');

    if (!qrCanvas) {
      return;
    }

    const dataUrl = qrCanvasToDataUrl(qrCanvas);
    triggerDownload(
      dataUrl,
      `contacta-auracast-qr-${slugify(broadcastId, 'broadcast-id')}.png`,
    );
  }

  return (
    <div className="contacta-signage-generator-tool">
      <div className="background-orb background-orb-left" />
      <div className="background-orb background-orb-right" />

      <div className="app-shell">
        <header className="topbar">
          <div>
            <h1>Contacta Signage Generator</h1>
          </div>
          <p className="topbar-copy">
            Create signage for your Auracast™ hearing assistance systems.
          </p>
        </header>

        <main className="main-layout">
          <ControlPanel
            fieldProps={fieldProps}
            touched={touched}
            validation={validation}
            exportFormat={exportFormat}
            onExportFormatChange={setExportFormat}
            onDownloadCustom={() => downloadSignage('custom')}
            onDownloadQr={downloadQrCode}
            onDownloadStandard={() => downloadSignage('standard')}
          />

          <PreviewPanel
            previewMode={previewMode}
            onPreviewModeChange={setPreviewMode}
            customPreview={
              <SignageCanvas
                headingId={customHeadingId}
                mode="custom"
                broadcastName={broadcastName}
                qrPayload={qrPayload}
                qrPlaceholderText={qrPlaceholderText}
                printSize={printSize}
                surface="preview"
              />
            }
            standardPreview={
              <SignageCanvas
                mode="standard"
                printSize={printSize}
                surface="preview"
              />
            }
          />
        </main>

        <div className="export-stage" aria-hidden="true">
          <SignageCanvas
            ref={customSignRef}
            mode="custom"
            broadcastName={broadcastName}
            qrPayload={qrPayload}
            qrPlaceholderText={qrPlaceholderText}
            printSize={printSize}
            surface="export"
          />
          <SignageCanvas
            ref={standardSignRef}
            mode="standard"
            printSize={printSize}
            surface="export"
          />
          <QrCodeFigure
            ref={hiddenQrRef}
            payload={qrPayload}
            title="Standalone hearing assistance QR"
            description="Standalone hearing assistance QR asset used for downloads."
            placeholderText={qrPlaceholderText}
            standalone
          />
        </div>
      </div>
    </div>
  );
}
