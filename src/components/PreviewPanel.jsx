export default function PreviewPanel({
  previewMode,
  onPreviewModeChange,
  customPreview,
  standardPreview,
}) {
  return (
    <section className="panel panel-preview" aria-labelledby="preview-title">
      <div className="panel-header panel-header-preview">
        <div>
          <p className="eyebrow">Preview</p>
          <h2 id="preview-title">Print-ready signage layouts</h2>
        </div>

        <div className="segmented-control" role="tablist" aria-label="Preview mode">
          <button
            type="button"
            role="tab"
            aria-selected={previewMode === 'custom'}
            className={`segment ${previewMode === 'custom' ? 'segment-active' : ''}`}
            onClick={() => onPreviewModeChange('custom')}
          >
            Custom signage
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={previewMode === 'standard'}
            className={`segment ${previewMode === 'standard' ? 'segment-active' : ''}`}
            onClick={() => onPreviewModeChange('standard')}
          >
            Standard signage
          </button>
        </div>
      </div>

      <div className="preview-stage">
        {previewMode === 'custom' ? customPreview : standardPreview}
      </div>
    </section>
  );
}
