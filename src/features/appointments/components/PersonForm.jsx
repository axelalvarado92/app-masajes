import { useState } from "react";
import { Save, X } from "lucide-react";

const INITIAL_FORM = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
};

export default function PersonForm({ onSubmit, onCancel, saving }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      await onSubmit(form);
    } catch (submitError) {
      console.error("Error al registrar persona:", submitError);
      setError(
        submitError.message || "No se pudo registrar la persona."
      );
    }
  }

  return (
    <div className="patient-form-panel">
      <div className="panel-heading">
        <div>
          <h2>Nueva persona</h2>
          <p>Registrá sus datos para poder asignarle un turno.</p>
        </div>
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
              autoFocus
            />
          </label>

          <label>
            Apellido
            <input
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
              maxLength={100}
            />
          </label>

          <label>
            Teléfono
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              maxLength={30}
            />
          </label>

          <label>
            Email
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              maxLength={255}
            />
          </label>
        </div>

        {error && (
          <p className="patient-feedback error" role="alert">
            {error}
          </p>
        )}

        <div className="patient-form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onCancel}
            disabled={saving}
          >
            <X size={16} />
            Cancelar
          </button>

          <button
            type="submit"
            className="primary-button"
            disabled={saving}
          >
            <Save size={16} />
            {saving ? "Guardando..." : "Registrar persona"}
          </button>
        </div>
      </form>
    </div>
  );
}