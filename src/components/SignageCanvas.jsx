import { forwardRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import auracastVehicleReferenceUrl from '../assets/auracast-vehicle-reference.svg';

const REFERENCE_WIDTH = 255.118;
const REFERENCE_HEIGHT = 367.087;
const DESIGN_PIXEL_RATIO = 16;

function toEm(value) {
  return `${Number((value / DESIGN_PIXEL_RATIO).toFixed(4))}em`;
}

function ReferenceCrop({ x, y, width, height, renderWidth, className }) {
  const scale = renderWidth / width;
  const renderHeight = height * scale;

  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        width: toEm(renderWidth),
        height: toEm(renderHeight),
        backgroundImage: `url('${auracastVehicleReferenceUrl}')`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${toEm(REFERENCE_WIDTH * scale)} ${toEm(
          REFERENCE_HEIGHT * scale,
        )}`,
        backgroundPosition: `${toEm(-x * scale)} ${toEm(-y * scale)}`,
      }}
    />
  );
}

function Step({ number, children }) {
  return (
    <div className="reference-step">
      <div className="reference-step-number">{number}</div>
      <p>{children}</p>
    </div>
  );
}

const SignageCanvas = forwardRef(function SignageCanvas(
  {
    mode,
    broadcastName = '',
    qrPayload,
    headingId,
    qrPlaceholderText,
    printSize = 'a4',
    surface = 'preview',
  },
  ref,
) {
  const trimmedName = broadcastName.trim();
  const nameValue = trimmedName || 'Broadcast name';
  const isCustom = mode === 'custom';

  return (
    <article
      ref={ref}
      className={`signage-canvas signage-reference signage-${mode} signage-print-${printSize} signage-surface-${surface}`}
      aria-label={isCustom ? 'Custom signage' : 'Standard signage'}
      data-testid={`${mode}-signage`}
    >
      <div className="reference-page">
        {isCustom ? (
          <header className="reference-meta">
            <p className="reference-name-line">Broadcast Name:</p>
            <h3 id={headingId} className="reference-name-line reference-name-line-prominent">
              {nameValue}
            </h3>
          </header>
        ) : null}

        <section className="reference-board">
          <div className="reference-board-top">
            <ReferenceCrop
              className="reference-auracast-logo"
              x={9}
              y={46}
              width={231}
              height={36}
              renderWidth={472}
            />
          </div>

          {isCustom ? (
            <div className="reference-board-custom">
              <div className="reference-custom-qr-position">
                <div className="reference-qr-card">
                  {qrPayload ? (
                    <QRCodeCanvas
                      value={qrPayload}
                      size={148}
                      marginSize={2}
                      bgColor="#ffffff"
                      fgColor="#0f172a"
                      includeMargin
                      data-testid="qr-code"
                    />
                  ) : (
                    <div className="reference-qr-placeholder" data-testid="qr-placeholder">
                      {qrPlaceholderText || 'QR appears once name and ID are valid.'}
                    </div>
                  )}
                </div>
              </div>

              <div className="reference-custom-main-symbol">
                <ReferenceCrop
                  className="reference-hearing-symbol reference-hearing-symbol-custom"
                  x={48}
                  y={95}
                  width={151}
                  height={142}
                  renderWidth={380}
                />
              </div>

              <p className="reference-board-title">Hearing Assistance Installed</p>
            </div>
          ) : (
            <div className="reference-board-standard">
              <ReferenceCrop
                className="reference-hearing-symbol"
                x={48}
                y={95}
                width={151}
                height={142}
                renderWidth={420}
              />
              <p className="reference-board-title">Hearing Assistance Installed</p>
            </div>
          )}
        </section>

        <section className="reference-steps">
          {isCustom ? (
            <>
              <Step number="1">Enable Auracast on your device</Step>
              <Step number="2">Scan the QR code or search for broadcasts</Step>
              <Step number="3">Select the broadcast name listed above</Step>
            </>
          ) : (
            <>
              <Step number="1">Enable Auracast on your device</Step>
              <Step number="2">Search for hearing assistance broadcasts</Step>
              <Step number="3">Select the available hearing assistance stream</Step>
            </>
          )}
        </section>

        <footer className="reference-footer">
          <ReferenceCrop
            className="reference-contacta-logo"
            x={78.96}
            y={330.12}
            width={90.43}
            height={24.91}
            renderWidth={206}
          />
        </footer>
      </div>
    </article>
  );
});

export default SignageCanvas;
