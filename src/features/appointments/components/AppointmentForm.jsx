import { useState } from "react";
import { Save, X } from "lucide-react";

function getLocalDateTime(timestamp) {
  const date = timestamp ? new Date(timestamp) : new Date();
  const offset = date.getTimezoneOffset() * 60_000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
}

export default function AppointmentForm({
  people,
  appointment,
  initialPersonId = "",
  onSubmit,
  onCancel,
  saving,
}) {
  const [form, setForm] = useState({
    personId: appointment?.personId ?? initialPersonId,
    appointmentDate: getLocalDateTime(
      appointment?.appointmentDate
    ),
    durationMinutes: String(appointment?.durationMinutes ?? 60),
    notes: appointment?.notes ?? "",
  });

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

    const durationMinutes = Number(form.durationMinutes);

    if (!form.personId) {
      setError("Seleccioná una persona.");
      return;
    }

    if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) {
      setError("La duración debe ser un número entero mayor que cero.");
      return;
    }

    try {
      await onSubmit({
        personId: form.personId,
        appointmentDate: new Date(
          form.appointmentDate
        ).toISOString(),
        durationMinutes,
        notes: form.notes.trim(),
      });
    } catch (submitError) {
      console.error("Error al guardar turno:", submitError);
      setError(
        submitError.message || "No se pudo guardar el turno."
      );
    }
  }

  return (
    <div className="patient-form-panel">
      <div className="panel-heading">
        <div>
          <h2>{appointment ? "Editar turno" : "Nuevo turno"}</h2>
          <p>
            {appointment
              ? "Modificá los datos de la reserva."
              : "Registrá una nueva reserva en la agenda."}
          </p>
        </div>
      </div>

      <form className="patient-form" onSubmit={handleSubmit}>
        <div className="patient-form-grid">
          <label>
            Persona *
            <select
              name="personId"
              value={form.personId}
              onChange={handleChange}
              disabled={Boolean(appointment)}
              required
            >
              <option value="">Seleccionar persona</option>
              {people.map((person) => (
                <option key={person.id} value={person.id}>
                  {`${person.firstName} ${person.lastName ?? ""}`.trim()}
                </option>
              ))}
            </select>
          </label>

          <label>
            Fecha y hora *
            <input
              type="datetime-local"
              name="appointmentDate"
              value={form.appointmentDate}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Duración (minutos) *
            <input
              type="number"
              name="durationMinutes"
              value={form.durationMinutes}
              onChange={handleChange}
              min="1"
              step="1"
              required
            />
          </label>

          <label>
            Notas
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={3}
              maxLength={2000}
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
            disabled={saving || people.length === 0}
          >
            <Save size={16} />
            {saving
              ? "Guardando..."
              : appointment
                ? "Guardar cambios"
                : "Crear turno"}
          </button>
        </div>
      </form>
    </div>
  );
}