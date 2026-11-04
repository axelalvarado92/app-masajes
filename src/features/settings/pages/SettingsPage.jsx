import { Info } from "lucide-react";

const brandColors = [
  { label: "Principal", hex: "#0293EF", desc: "Azul de marca" },
  { label: "Hover", hex: "#007ACB", desc: "Interacción activa" },
  { label: "Fondo", hex: "#0B0D12", desc: "Fondo general" },
  { label: "Superficie", hex: "#151922", desc: "Paneles y tarjetas" },
  { label: "Elevado", hex: "#1C2230", desc: "Superficies elevadas" },
  { label: "Texto", hex: "#FFFFFF", desc: "Texto principal" },
];

export default function SettingsPage() {
  return (
    <section className="settings-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">IDENTIDAD VISUAL</span>
          <h1>Configuración</h1>
          <p>Paleta y marca de FN Masajes.</p>
        </div>
      </div>

      <div className="panel identity-panel">
        <div className="identity-header">
          <div className="identity-logo">
            <img src="/logo-masajes.png" alt="FN Masajes" />
          </div>
          <div>
            <strong>FN Masajes</strong>
            <span>Franco Nicolás · Identidad visual definitiva</span>
          </div>
        </div>

        <div className="identity-swatches">
          {brandColors.map((color) => (
            <div className="identity-swatch" key={color.hex}>
              <span
                className="identity-swatch-dot"
                style={{
                  backgroundColor: color.hex,
                  border: color.hex === "#FFFFFF" ? "1px solid #293140" : undefined,
                }}
              />
              <div>
                <strong>{color.label}</strong>
                <span>{color.hex}</span>
                <span>{color.desc}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="identity-note">
          <Info size={15} />
          <span>
            Los colores de la aplicación están definidos en el sistema de diseño y se aplican
            de forma centralizada. Para modificarlos, actualizá las variables en{" "}
            <code>src/styles/theme.css</code>.
          </span>
        </div>
      </div>
    </section>
  );
}
