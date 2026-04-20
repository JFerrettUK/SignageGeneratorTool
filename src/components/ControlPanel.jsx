function Field({
  id,
  label,
  helperText,
  placeholder,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
}) {
  const helpId = helperText ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [helpId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">{label}</span>
      {helperText ? (
        <span className="field-help" id={helpId}>
          {helperText}
        </span>
      ) : null}
      <input
        aria-label={label}
        id={id}
        className={`field-input ${error ? 'field-input-error' : ''}`}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
      />
      <span className="field-error" id={`${id}-error`}>
        {error || ' '}
      </span>
    </label>
  );
}

function ActionButton({ children, onClick, disabled, tone = 'primary' }) {
  return (
    <button
      className={`action-button action-button-${tone}`}
      type="button"
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

export default function ControlPanel({
  fieldProps,
  touched,
  validation,
  exportFormat,
  onExportFormatChange,
  onDownloadCustom,
  onDownloadQr,
  onDownloadStandard,
  onSend,
  sendState,
  sendMessage,
  statusId,
}) {
  return (
    <section className="panel panel-controls" aria-labelledby="controls-title">
      <div className="panel-header">
        <h2 id="controls-title">Create Auracast™ signage</h2>
      </div>

      <div className="copy-stack">
        <div className="notice">
          <strong>Important:</strong> Broadcast name needs to be set before generating or
          printing the QR code to ensure it functions correctly. If the broadcast name changes later the QR code
          needs to be regenerated.
        </div>
      </div>

      <form className="form-grid" onSubmit={(event) => event.preventDefault()}>
        <Field
          id="broadcastName"
          label="Broadcast Name"
          helperText="You will see this name when connecting on your device."
          placeholder="Main auditorium hearing support"
          value={fieldProps.broadcastName.value}
          onChange={fieldProps.broadcastName.onChange}
          onBlur={fieldProps.broadcastName.onBlur}
          error={touched.broadcastName ? validation.errors.broadcastName : ''}
        />

        <Field
          id="broadcastId"
          label="Broadcast ID"
          helperText="You may see this reference when connecting to the Auracast™ broadcast."
          placeholder="AUR-2048"
          value={fieldProps.broadcastId.value}
          onChange={fieldProps.broadcastId.onChange}
          onBlur={fieldProps.broadcastId.onBlur}
          error={touched.broadcastId ? validation.errors.broadcastId : ''}
        />
      </form>

      <div className="export-format-card">
        <p className="section-label">Signage export format</p>
        <div className="segmented-control" role="radiogroup" aria-label="Signage export format">
          {['pdf', 'jpg'].map((option) => (
            <button
              key={option}
              type="button"
              className={`segment ${exportFormat === option ? 'segment-active' : ''}`}
              role="radio"
              aria-checked={exportFormat === option}
              onClick={() => onExportFormatChange(option)}
            >
              {option.toUpperCase()}
            </button>
          ))}
        </div>
        <p className="support-copy">
          The PDF is a vector option for printing
          signage at full size, allowing professional-quality prints for your venues. JPG is good for quickly sharing files within your team.
        </p>
      </div>

      <div className="actions-grid">
        <ActionButton
          onClick={onDownloadCustom}
          disabled={!validation.canDownloadCustom}
        >
          Download Custom Signage
        </ActionButton>

        <ActionButton
          onClick={onDownloadQr}
          disabled={!validation.canDownloadQr}
          tone="secondary"
        >
          Download QR Code
        </ActionButton>

        <ActionButton onClick={onDownloadStandard} disabled={false} tone="secondary">
          Download Standard Signage
        </ActionButton>

      </div>

      <div className="delivery-card">
        <p className="section-label">Email signage pack</p>
        <Field
          id="email"
          label="Delivery Email"
          helperText="Send the custom signage pack to a colleague or venue contact."
          type="email"
          placeholder="facilities@contacta.co.uk"
          value={fieldProps.email.value}
          onChange={fieldProps.email.onChange}
          onBlur={fieldProps.email.onBlur}
          error={touched.email ? validation.errors.email : ''}
        />

        <ActionButton onClick={onSend} disabled={!validation.canSend || sendState === 'loading'}>
          {sendState === 'loading' ? 'Sending...' : 'Send'}
        </ActionButton>
      </div>

      {sendMessage ? (
        <div
          className={`status-banner status-banner-${sendState}`}
          id={statusId}
          aria-live="polite"
        >
          {sendMessage}
        </div>
      ) : null}
    </section>
  );
}
