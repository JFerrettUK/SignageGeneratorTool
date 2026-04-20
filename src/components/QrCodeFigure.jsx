import { forwardRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';

const QrCodeFigure = forwardRef(function QrCodeFigure(
  { payload, title, description, placeholderText, standalone = false },
  ref,
) {
  const isReady = Boolean(payload);

  return (
    <figure
      ref={ref}
      className={`qr-figure ${standalone ? 'qr-figure-standalone' : ''}`}
      data-testid="qr-figure"
    >
      <div className="qr-frame">
        {isReady ? (
          <QRCodeCanvas
            value={payload}
            size={standalone ? 320 : 188}
            marginSize={2}
            bgColor="#f7f8fb"
            fgColor="#0f172a"
            includeMargin
            data-testid="qr-code"
          />
        ) : (
          <div className="qr-placeholder" data-testid="qr-placeholder">
            {placeholderText || 'QR appears when the broadcast name and a valid Auracast™ Broadcast ID are set.'}
          </div>
        )}
      </div>
      <figcaption>
        <strong>{title}</strong>
        <span>{description}</span>
      </figcaption>
    </figure>
  );
});

export default QrCodeFigure;
