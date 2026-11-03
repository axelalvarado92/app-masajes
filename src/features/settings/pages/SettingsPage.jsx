export default function SettingsPage({ primaryColor, setPrimaryColor }) {
  return (
    <section className="settings-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">PERSONALIZACIÓN</span>
          <h1>Configuración</h1>
          <p>Elegí el color principal de tu espacio.</p>
        </div>
      </div>

      <div className="panel color-settings">
        <div className="color-preview">
          <span
            className="color-preview-swatch"
            style={{ backgroundColor: primaryColor }}
          />
          <div>
            <strong>Color principal</strong>
            <p>{primaryColor.toUpperCase()}</p>
          </div>
        </div>

        <label className="color-picker-label" htmlFor="primary-color">
          Elegí un color
        </label>

        <input
          id="primary-color"
          className="color-picker"
          type="color"
          value={primaryColor}
          onChange={(event) => setPrimaryColor(event.target.value)}
        />
      </div>
    </section>
  );
}
