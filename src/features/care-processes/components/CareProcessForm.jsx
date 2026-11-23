import { useState } from "react";
import { Save, X } from "lucide-react";

function getToday() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000)
    .toISOString()
    .slice(0, 10);
}

export default function CareProcessForm({
  patients,
  initialData = null,
  onSubmit,
  onCancel,
  saving,
}) {
  const isEditing = Boolean(initialData);

  const [form, setForm] = useState(() => ({
    patientId: initialData?.patientId ?? "",
    name: initialData?.name ?? "",
    description: initialData?.description ?? "",
    startDate: initialData?.startDate ?? getToday(),
    notes: initialData?.notes ?? "",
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

    try {
      await onSubmit(form);
    } catch (submissionError) {
      setError(
        submissionError.message ||
          "No se pudo guardar el proceso. Intentá nuevamente."
      );
    }
  }

  return (
    <section className="panel patient-form-panel">
      <div className="panel-heading">
        <div>
          <h2>{isEditing ? "Editar proceso" : "Nuevo proceso de atención"}</h2>
          <p>
            {isEditing
              ? "Actualizá la información del proceso."
              : "Registrá un proceso y vinculalo a un paciente existente."}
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
            Paciente *
            <select
              name="patientId"
              value={form.patientId}
              onChange={handleChange}
              required
              disabled={isEditing || saving}
            >
              <option value="">Seleccioná un paciente</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name}
                  {!patient.isActive ? " (inactivo)" : ""}
                </option>
              ))}
            </select>
            {isEditing && (
              <span className="care-process-hint">
                El paciente asociado no se puede modificar.
              </span>
            )}
          </label>

          <label>
            Nombre del proceso *
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              maxLength={150}
              placeholder="Ej. Recuperación de hombro"
              disabled={saving}
            />
          </label>

          <label>
            Fecha de inicio *
            <input
              type="date"
              name="startDate"
              value={form.startDate}
              onChange={handleChange}
              required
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
              placeholder="Descripción u objetivo del proceso..."
              disabled={saving}
            />
          </label>

          <label className="patient-form-full">
            Notas
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={3}
              maxLength={4000}
              placeholder="Observaciones adicionales..."
              disabled={saving}
            />
          </label>
        </div>

        {!isEditing && (
          <p className="care-process-hint">
            El proceso se creará con estado inicial “En curso”.
          </p>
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
                : "Crear proceso"}
          </button>
        </div>
      </form>
    </section>
  );
}
