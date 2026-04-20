import { forwardRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';

const REFERENCE_WIDTH = 255.118;
const REFERENCE_HEIGHT = 367.087;

function ReferenceCrop({ x, y, width, height, renderWidth, className }) {
  const scale = renderWidth / width;

  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        width: `${renderWidth}px`,
        height: `${height * scale}px`,
        backgroundImage: "url('/auracast-vehicle-reference.svg')",
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${REFERENCE_WIDTH * scale}px ${REFERENCE_HEIGHT * scale}px`,
        backgroundPosition: `${-x * scale}px ${-y * scale}px`,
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
  { mode, broadcastName, broadcastId, qrPayload, headingId, qrPlaceholderText },
  ref,
) {
  const trimmedName = broadcastName.trim();
  const trimmedId = broadcastId.trim();
  const nameValue = trimmedName || 'Broadcast name';
  const idValue = trimmedId || 'BroadcastID';
  const isCustom = mode === 'custom';

  return (
    <article
      ref={ref}
      className={`signage-canvas signage-reference signage-${mode}`}
      aria-labelledby={headingId}
      data-testid={`${mode}-signage`}
    >
      <div className="reference-page">
        <header className="reference-meta">
          <h3 id={headingId} className="reference-id-line">
            Broadcast ID: {idValue}
          </h3>
          {isCustom ? (
            <p className="reference-name-line">Broadcast Name: {nameValue}</p>
          ) : null}
        </header>

        <section className="reference-board">
          <div className="reference-board-top">
            <ReferenceCrop
              className="reference-auracast-logo"
              x={9}
              y={46}
              width={231}
              height={31}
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
                      {qrPlaceholderText || 'QR appears when the broadcast name and a valid Auracast™ Broadcast ID are set.'}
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
                  renderWidth={332}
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
                renderWidth={332}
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
              <Step number="2">For assistants, open settings and search for broadcasts</Step>
              <Step number="3">Select the broadcast ID listed above</Step>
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
