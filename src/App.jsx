import { useId, useRef, useState } from 'react';
import ControlPanel from './components/ControlPanel';
import PreviewPanel from './components/PreviewPanel';
import QrCodeFigure from './components/QrCodeFigure';
import SignageCanvas from './components/SignageCanvas';
import {
  exportNodeAsJpg,
  exportNodeAsPdf,
  nodeToAssetDataUrl,
  qrCanvasToDataUrl,
  triggerDownload,
} from './lib/exporters';
import { sendSignageEmail } from './lib/email';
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
  const [qrMode, setQrMode] = useState('simple');
  const [broadcastName, setBroadcastName] = useState('');
  const [broadcastId, setBroadcastId] = useState('');
  const [broadcastCode, setBroadcastCode] = useState('');
  const [advertiserAddress, setAdvertiserAddress] = useState('');
  const [advertiserAddressType, setAdvertiserAddressType] = useState('0');
  const [advertisingSid, setAdvertisingSid] = useState('');
  const [paInterval, setPaInterval] = useState('');
  const [numSubgroups, setNumSubgroups] = useState('');
  const [email, setEmail] = useState('');
  const [previewMode, setPreviewMode] = useState('custom');
  const [exportFormat, setExportFormat] = useState('pdf');
  const [sendState, setSendState] = useState('idle');
  const [sendMessage, setSendMessage] = useState('');
  const [touched, setTouched] = useState({
    broadcastName: false,
    broadcastId: false,
    advertiserAddress: false,
    advertisingSid: false,
    paInterval: false,
    numSubgroups: false,
    email: false,
  });

  const customSignRef = useRef(null);
  const standardSignRef = useRef(null);
  const hiddenQrRef = useRef(null);
  const customHeadingId = useId();
  const standardHeadingId = useId();
  const statusId = useId();

  const validation = getValidationState({
    qrMode,
    broadcastName,
    broadcastId,
    advertiserAddress,
    advertisingSid,
    paInterval,
    numSubgroups,
    email,
  });
  const qrPayload = getQrPayload({
    qrMode,
    broadcastName,
    broadcastId,
    broadcastCode,
    advertiserAddress,
    advertiserAddressType,
    advertisingSid,
    paInterval,
    numSubgroups,
  });
  const qrPlaceholderText = qrMode === 'advanced'
    ? 'QR appears when the broadcast name, Broadcast ID, advertiser address, and Advertising SID are set.'
    : 'QR appears when the broadcast name and a valid Broadcast ID are set.';

  const fieldProps = {
    qrMode: {
      value: qrMode,
      onChange: setQrMode,
    },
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
    broadcastCode: {
      value: broadcastCode,
      onChange: setBroadcastCode,
      onBlur: () => {},
    },
    advertiserAddress: {
      value: advertiserAddress,
      onChange: setAdvertiserAddress,
      onBlur: () => setTouched((current) => ({ ...current, advertiserAddress: true })),
    },
    advertiserAddressType: {
      value: advertiserAddressType,
      onChange: setAdvertiserAddressType,
    },
    advertisingSid: {
      value: advertisingSid,
      onChange: setAdvertisingSid,
      onBlur: () => setTouched((current) => ({ ...current, advertisingSid: true })),
    },
    paInterval: {
      value: paInterval,
      onChange: setPaInterval,
      onBlur: () => setTouched((current) => ({ ...current, paInterval: true })),
    },
    numSubgroups: {
      value: numSubgroups,
      onChange: setNumSubgroups,
      onBlur: () => setTouched((current) => ({ ...current, numSubgroups: true })),
    },
    email: {
      value: email,
      onChange: setEmail,
      onBlur: () => setTouched((current) => ({ ...current, email: true })),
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
        )}.${exportFormat}`
      : `contacta-standard-signage.${exportFormat}`;

    if (exportFormat === 'pdf') {
      await exportNodeAsPdf(targetRef.current, filename);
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

  async function handleSend() {
    const qrCanvas = hiddenQrRef.current?.querySelector('canvas');

    if (!validation.canSend || !customSignRef.current || !qrCanvas) {
      return;
    }

    setSendState('loading');
    setSendMessage('');

    try {
      const signageAsset = await nodeToAssetDataUrl(customSignRef.current);
      const qrAsset = qrCanvasToDataUrl(qrCanvas);

      await sendSignageEmail({
        email: email.trim(),
        broadcastName: broadcastName.trim(),
        broadcastId: broadcastId.trim(),
        signageAsset,
        qrAsset,
      });

      setSendState('success');
      setSendMessage(`Signage pack queued for ${email.trim()}.`);
    } catch (error) {
      setSendState('error');
      setSendMessage(
        error instanceof Error
          ? error.message
          : 'The send request failed. Please try again.',
      );
    }
  }

  return (
    <div className="app-shell">
      <div className="background-orb background-orb-left" />
      <div className="background-orb background-orb-right" />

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
          onSend={handleSend}
          sendState={sendState}
          sendMessage={sendMessage}
          statusId={statusId}
        />

        <PreviewPanel
          previewMode={previewMode}
          onPreviewModeChange={setPreviewMode}
          customPreview={
            <SignageCanvas
              headingId={customHeadingId}
              mode="custom"
              broadcastName={broadcastName}
              broadcastId={broadcastId}
              qrPayload={qrPayload}
              qrPlaceholderText={qrPlaceholderText}
            />
          }
          standardPreview={
            <SignageCanvas
              headingId={standardHeadingId}
              mode="standard"
              broadcastName={broadcastName}
              broadcastId={broadcastId}
            />
          }
        />
      </main>

      <div className="export-stage" aria-hidden="true">
        <SignageCanvas
          ref={customSignRef}
          mode="custom"
          broadcastName={broadcastName}
          broadcastId={broadcastId}
          qrPayload={qrPayload}
          qrPlaceholderText={qrPlaceholderText}
        />
        <SignageCanvas
          ref={standardSignRef}
          mode="standard"
          broadcastName={broadcastName}
          broadcastId={broadcastId}
        />
        <QrCodeFigure
          ref={hiddenQrRef}
          payload={qrPayload}
          title="Standalone hearing assistance QR"
          description="Standalone hearing assistance QR asset used for downloads and email delivery."
          placeholderText={qrPlaceholderText}
          standalone
        />
      </div>
    </div>
  );
}
