
import { useState } from "react";
import { Save, X } from "lucide-react";

function getToday() {
  const now = new Date();
  const offset = now.getTimezoneOffset();

  return new Date(now.getTime() - offset * 60_000)
    .toISOString()
    .slice(0, 10);
}

const EMPTY_FORM = {
  name: "",
  description: "",
  eventDate: getToday(),
  startTime: "",
  endTime: "",
  location: "",
  notes: "",
  status: "planned",
};

export default function EventForm({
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
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (
      form.startTime &&
      form.endTime &&
      form.endTime <= form.startTime
    ) {
      setError("La hora de finalización debe ser posterior a la de inicio.");
      return;
    }

    try {
      await onSubmit({
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        notes: form.notes.trim(),
      });
    } catch (submitError) {
      setError(
        submitError.message || "No se pudo guardar el evento."
      );
    }
  }

  return (
    <section className="panel patient-form-panel">
      <div className="panel-heading">
        <div>
          <h2>{isEditing ? "Editar evento" : "Nuevo evento"}</h2>
          <p>
            {isEditing
              ? "Actualizá la información de la actividad."
              : "Registrá una feria, jornada o encuentro."}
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
          <label className="patient-form-full">
            Nombre del evento *
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              maxLength={150}
              placeholder="Ej. Jornada de bienestar"
              disabled={saving}
            />
          </label>

          <label>
            Fecha *
            <input
              type="date"
              name="eventDate"
              value={form.eventDate}
              onChange={handleChange}
              required
              disabled={saving}
            />
          </label>

          <label>
            Estado
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              disabled={saving}
            >
              <option value="planned">Programado</option>
              <option value="completed">Finalizado</option>
              <option value="cancelled">Cancelado</option>
            </select>
          </label>

          <label>
            Hora de inicio
            <input
              type="time"
              name="startTime"
              value={form.startTime}
              onChange={handleChange}
              disabled={saving}
            />
          </label>

          <label>
            Hora de finalización
            <input
              type="time"
              name="endTime"
              value={form.endTime}
              onChange={handleChange}
              disabled={saving}
            />
          </label>

          <label className="patient-form-full">
            Lugar
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              maxLength={250}
              placeholder="Dirección o lugar del evento"
              disabled={saving}
            />
          </label>

          <label className="patient-form-full">
            Descripción
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              maxLength={2000}
              placeholder="Descripción de la actividad..."
              disabled={saving}
            />
          </label>

          <label className="patient-form-full">
            Notas internas
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={3}
              maxLength={4000}
              placeholder="Observaciones internas..."
              disabled={saving}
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
                : "Crear evento"}
          </button>
        </div>
      </form>
    </section>
  );
}
