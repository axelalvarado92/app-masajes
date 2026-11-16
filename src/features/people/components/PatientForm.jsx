
import { useState } from "react";
import { Save, X } from "lucide-react";

const EMPTY_FORM = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  birthDate: "",
  administrativeNotes: "",
  acquisitionSource: "unknown",
  acquisitionSourceDetail: "",
  marketingConsent: false,
};

export default function PatientForm({
  initialData = null,
  onSubmit,
  onCancel,
  saving,
}) {
  const isEditing = Boolean(initialData);

  const [form, setForm] = useState(() => ({
    ...EMPTY_FORM,
    ...(initialData ?? {}),
  }));

  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      await onSubmit(form);
    } catch (submissionError) {
      setError(
        submissionError.message ||
          "No se pudo guardar el paciente. Intentá nuevamente."
      );
    }
  }

  return (
    <section className="panel patient-form-panel">
      <div className="panel-heading">
        <div>
          <h2>{isEditing ? "Editar paciente" : "Nuevo paciente"}</h2>
          <p>
            {isEditing
              ? "Actualizá los datos personales y administrativos."
              : "Completá los datos personales y administrativos."}
          </p>
        </div>

        <button
          type="button"
          className="icon-button"
          onClick={onCancel}
          aria-label="Cerrar formulario"
          disabled={saving}
        >
          <X size={18} />
        </button>
      </div>

      <form className="patient-form" onSubmit={handleSubmit}>
        <div className="patient-form-grid">
          <label>
            Nombre *
            <input
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              required
              maxLength={100}
              autoComplete="given-name"
              placeholder="Nombre"
            />
          </label>

          <label>
            Apellido
            <input
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
              maxLength={100}
              autoComplete="family-name"
              placeholder="Apellido"
            />
          </label>

          <label>
            Teléfono
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              autoComplete="tel"
              placeholder="+54 9 11 1234-5678"
            />
          </label>

          <label>
            Correo electrónico
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              placeholder="correo@ejemplo.com"
            />
          </label>

          <label>
            Fecha de nacimiento
            <input
              type="date"
              name="birthDate"
              value={form.birthDate ?? ""}
              onChange={handleChange}
            />
          </label>

          <label className="patient-form-full">
            Notas administrativas
            <textarea
              name="administrativeNotes"
              value={form.administrativeNotes}
              onChange={handleChange}
              rows={3}
              placeholder="Información administrativa relevante..."
            />
          </label>
        </div>

        <label className="patient-consent">
          <input
            type="checkbox"
            name="marketingConsent"
            checked={form.marketingConsent}
            onChange={handleChange}
          />
          <span>
            La persona acepta recibir comunicaciones comerciales.
          </span>
        </label>

        <p className="patient-form-hint">
          El consentimiento comercial es opcional y debe ser explícito.
        </p>

        {!isEditing && (
          <div className="patient-form-grid">
            <label>
              ¿Cómo conoció el servicio?
              <select
                name="acquisitionSource"
                value={form.acquisitionSource}
                onChange={handleChange}
                required
              >
                <option value="unknown">No especificado</option>
                <option value="referral">Recomendación</option>
                <option value="social_media">Redes sociales</option>
                <option value="web_search">Búsqueda web</option>
                <option value="other">Otro</option>
              </select>
            </label>

            <label>
              Detalle del origen
              <input
                name="acquisitionSourceDetail"
                value={form.acquisitionSourceDetail}
                onChange={handleChange}
                maxLength={250}
                placeholder="Instagram, recomendación..."
              />
            </label>
          </div>
        )}

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <div className="patient-form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onCancel}
            disabled={saving}
          >
            Cancelar
          </button>

          <button
            type="submit"
            className="primary-button"
            disabled={saving}
          >
            <Save size={16} />
            {saving
              ? "Guardando..."
              : isEditing
                ? "Guardar cambios"
                : "Guardar paciente"}
          </button>
        </div>
      </form>
    </section>
  );
}
