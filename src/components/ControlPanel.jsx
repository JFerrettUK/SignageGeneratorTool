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

function SelectField({ id, label, helperText, value, onChange, options }) {
  const helpId = helperText ? `${id}-help` : undefined;

  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">{label}</span>
      {helperText ? (
        <span className="field-help" id={helpId}>
          {helperText}
        </span>
      ) : null}
      <select
        aria-label={label}
        id={id}
        className="field-input field-select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={helpId}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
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
        <h2 id="controls-title">Create Auracast™ hearing assistance signage</h2>
      </div>

      <div className="copy-stack">
        <div className="notice">
          <strong>Important:</strong> Broadcast name needs to be set before generating or
          printing the QR code to ensure it functions correctly. If the broadcast name changes later the QR code
          needs to be regenerated.
        </div>
      </div>

      <div className="setup-mode-card">
        <p className="section-label">Hearing assistance QR setup</p>
        <div className="segmented-control" role="radiogroup" aria-label="Hearing assistance QR setup">
          {[
            { value: 'simple', label: 'Simple setup' },
            { value: 'advanced', label: 'Advanced setup' },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              className={`segment ${fieldProps.qrMode.value === option.value ? 'segment-active' : ''}`}
              role="radio"
              aria-checked={fieldProps.qrMode.value === option.value}
              onClick={() => fieldProps.qrMode.onChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className="support-copy">
          {fieldProps.qrMode.value === 'advanced'
            ? 'Use this if you need to add the transmitter details for a more specific QR code.'
            : 'Use this for the quickest hearing assistance setup using the main broadcast details.'}
        </p>
      </div>

      <form className="form-grid" onSubmit={(event) => event.preventDefault()}>
        <Field
          id="broadcastName"
          label="Broadcast Name"
          helperText="People using hearing assistance will see this name when connecting on their device."
          placeholder="Main auditorium hearing support"
          value={fieldProps.broadcastName.value}
          onChange={fieldProps.broadcastName.onChange}
          onBlur={fieldProps.broadcastName.onBlur}
          error={touched.broadcastName ? validation.errors.broadcastName : ''}
        />

        <Field
          id="broadcastId"
          label="Broadcast ID"
          helperText="This reference helps compatible devices find the correct hearing assistance broadcast."
          placeholder="DE51E9"
          value={fieldProps.broadcastId.value}
          onChange={fieldProps.broadcastId.onChange}
          onBlur={fieldProps.broadcastId.onBlur}
          error={touched.broadcastId ? validation.errors.broadcastId : ''}
        />

        <Field
          id="broadcastCode"
          label="Privacy Key"
          helperText="Only needed if access to the hearing assistance broadcast is protected."
          placeholder="FilmFlicsA1"
          value={fieldProps.broadcastCode.value}
          onChange={fieldProps.broadcastCode.onChange}
          onBlur={fieldProps.broadcastCode.onBlur}
          error=""
        />
      </form>

      {fieldProps.qrMode.value === 'advanced' ? (
        <div className="advanced-card">
          <p className="section-label">Additional broadcast details</p>
          <div className="advanced-grid">
            <Field
              id="advertiserAddress"
              label="Advertiser Address"
              helperText="The Bluetooth address of the transmitter."
              placeholder="AABBCC001122"
              value={fieldProps.advertiserAddress.value}
              onChange={fieldProps.advertiserAddress.onChange}
              onBlur={fieldProps.advertiserAddress.onBlur}
              error={touched.advertiserAddress ? validation.errors.advertiserAddress : ''}
            />

            <SelectField
              id="advertiserAddressType"
              label="Advertiser Address Type"
              helperText="Most systems use Public unless the transmitter documentation says otherwise."
              value={fieldProps.advertiserAddressType.value}
              onChange={fieldProps.advertiserAddressType.onChange}
              options={[
                { value: '0', label: 'Public (0)' },
                { value: '1', label: 'Random / static (1)' },
              ]}
            />

            <Field
              id="advertisingSid"
              label="Advertising SID"
              helperText="The transmitter advertising set identifier, between 0 and 15."
              placeholder="01"
              value={fieldProps.advertisingSid.value}
              onChange={fieldProps.advertisingSid.onChange}
              onBlur={fieldProps.advertisingSid.onBlur}
              error={touched.advertisingSid ? validation.errors.advertisingSid : ''}
            />

            <Field
              id="paInterval"
              label="PA Interval"
              helperText="Optional. Add this if the transmitter provides it."
              placeholder="FFFF"
              value={fieldProps.paInterval.value}
              onChange={fieldProps.paInterval.onChange}
              onBlur={fieldProps.paInterval.onBlur}
              error={touched.paInterval ? validation.errors.paInterval : ''}
            />

            <Field
              id="numSubgroups"
              label="Number of Subgroups"
              helperText="Optional. Use this when the broadcast includes multiple listening streams."
              placeholder="1"
              value={fieldProps.numSubgroups.value}
              onChange={fieldProps.numSubgroups.onChange}
              onBlur={fieldProps.numSubgroups.onBlur}
              error={touched.numSubgroups ? validation.errors.numSubgroups : ''}
            />
          </div>
        </div>
      ) : null}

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
