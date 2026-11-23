import { useState } from "react";
import { Save, X } from "lucide-react";

const PROCESS_STATUS_LABELS = {
  in_progress: "En curso",
  paused: "Pausado",
  completed: "Completado",
  cancelled: "Cancelado",
};

const TREATMENT_CATEGORY_LABELS = {
  sports_massage: "Masajes deportivos",
  decontracting: "Descontracturantes",
  injuries: "Lesiones",
  wellness_relaxation: "Bienestar y relajación",
};

const BODY_AREA_GROUP_LABELS = {
  head_neck: "Cabeza y cuello",
  back_torso: "Espalda y torso",
  upper_limbs: "Miembros superiores",
  lower_limbs: "Miembros inferiores",
};

function getLocalDateTime(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset();

  return new Date(date.getTime() - offset * 60_000)
    .toISOString()
    .slice(0, 16);
}

function getCurrentLocalDateTime() {
  const now = new Date();
  const offset = now.getTimezoneOffset();

  return new Date(now.getTime() - offset * 60_000)
    .toISOString()
    .slice(0, 16);
}

function AssociationGroup({
  title,
  items,
  selectedIds,
  onToggle,
  getLabel,
  isSelectable = () => true,
  emptyText,
}) {
  return (
    <fieldset className="session-association-group">
      <legend>{title}</legend>

      {items.length === 0 ? (
        <p className="session-association-empty">{emptyText}</p>
      ) : (
        <div className="session-association-options">
          {items.map((item) => {
            const selected = selectedIds.includes(item.id);
            const selectable = isSelectable(item, selected);

            return (
              <label
                key={item.id}
                className={`session-association-option ${
                  !selectable ? "option-unavailable" : ""
                }`}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  disabled={!selectable && !selected}
                  onChange={(event) =>
                    onToggle(item.id, event.target.checked)
                  }
                />

                <span>{getLabel(item, selected)}</span>
              </label>
            );
          })}
        </div>
      )}
    </fieldset>
  );
}

export default function SessionForm({
  patients,
  treatments,
  bodyAreas,
  processes,
  initialData = null,
  onSubmit,
  onCancel,
  saving,
}) {
  const isEditing = Boolean(initialData);

  const [form, setForm] = useState(() => ({
    patientId: initialData?.patientId ?? "",
    sessionDate: initialData
      ? getLocalDateTime(initialData.sessionDate)
      : getCurrentLocalDateTime(),
    durationMinutes: initialData?.durationMinutes ?? 60,
    notes: initialData?.notes ?? "",
    treatmentIds: initialData?.treatmentIds ?? [],
    bodyAreaIds: initialData?.bodyAreaIds ?? [],
    careProcessIds: initialData?.careProcessIds ?? [],
  }));

  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === "patientId" ? { careProcessIds: [] } : {}),
    }));
  }

  function toggleAssociation(field, id, checked) {
    setForm((current) => ({
      ...current,
      [field]: checked
        ? [...current[field], id]
        : current[field].filter((itemId) => itemId !== id),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.patientId) {
      setError("Seleccioná un paciente.");
      return;
    }

    if (!form.sessionDate) {
      setError("Ingresá la fecha y hora de la sesión.");
      return;
    }

    const duration = Number(form.durationMinutes);

    if (!Number.isInteger(duration) || duration <= 0) {
      setError("La duración debe ser un número entero mayor que cero.");
      return;
    }

    try {
      await onSubmit({
        ...form,
        durationMinutes: duration,
        sessionDate: new Date(form.sessionDate).toISOString(),
      });
    } catch (submissionError) {
      setError(
        submissionError.message ||
          "No se pudo guardar la sesión. Intentá nuevamente."
      );
    }
  }

  const selectedTreatmentIds = form.treatmentIds;
  const selectedBodyAreaIds = form.bodyAreaIds;
  const selectedCareProcessIds = form.careProcessIds;

  const availableTreatments = treatments.filter(
    (item) => item.isActive || selectedTreatmentIds.includes(item.id)
  );

  const availableBodyAreas = bodyAreas.filter(
    (item) => item.isActive || selectedBodyAreaIds.includes(item.id)
  );

  const patientProcesses = processes.filter(
    (process) =>
      process.patientId === form.patientId &&
      (
        ["in_progress", "paused"].includes(process.status) ||
        selectedCareProcessIds.includes(process.id)
      )
  );

  return (
    <section className="panel patient-form-panel">
      <div className="panel-heading">
        <div>
          <h2>{isEditing ? "Editar sesión" : "Registrar sesión"}</h2>
          <p>
            {isEditing
              ? "Actualizá los datos de la atención realizada."
              : "Registrá una atención que ya se realizó."}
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
            Fecha y hora *
            <input
              type="datetime-local"
              name="sessionDate"
              value={form.sessionDate}
              onChange={handleChange}
              required
              disabled={saving}
            />
          </label>

          <label>
            Duración en minutos *
            <input
              type="number"
              name="durationMinutes"
              value={form.durationMinutes}
              onChange={handleChange}
              min="1"
              max="1440"
              step="1"
              required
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
              placeholder="Observaciones de la sesión..."
              disabled={saving}
            />
          </label>
        </div>

        <div className="session-associations">
          <div>
            <h3>Tratamientos realizados</h3>
            <p>Podés seleccionar más de un tratamiento.</p>

            <AssociationGroup
              title="Tratamientos"
              items={availableTreatments}
              selectedIds={selectedTreatmentIds}
              onToggle={(id, checked) =>
                toggleAssociation("treatmentIds", id, checked)
              }
              getLabel={(item, selected) =>
                `${item.name} · ${
                  TREATMENT_CATEGORY_LABELS[item.classification] ??
                  item.classification
                }${!item.isActive && selected ? " (inactivo)" : ""}`
              }
              isSelectable={(item) => item.isActive}
              emptyText="No hay tratamientos disponibles. Podés configurarlos desde Configuración."
            />
          </div>

          <div>
            <h3>Zonas corporales</h3>
            <p>Indicá las zonas trabajadas durante la atención.</p>

            <AssociationGroup
              title="Zonas corporales"
              items={availableBodyAreas}
              selectedIds={selectedBodyAreaIds}
              onToggle={(id, checked) =>
                toggleAssociation("bodyAreaIds", id, checked)
              }
              getLabel={(item, selected) =>
                `${item.name} · ${
                  BODY_AREA_GROUP_LABELS[item.classification] ??
                  item.classification
                }${!item.isActive && selected ? " (inactiva)" : ""}`
              }
              isSelectable={(item) => item.isActive}
              emptyText="No hay zonas corporales disponibles. Podés configurarlas desde Configuración."
            />
          </div>

          <div>
            <h3>Procesos relacionados</h3>
            <p>
              Solo se pueden vincular procesos del paciente seleccionado que
              estén en curso o pausados.
            </p>

            <AssociationGroup
              title="Procesos del paciente"
              items={patientProcesses}
              selectedIds={selectedCareProcessIds}
              onToggle={(id, checked) =>
                toggleAssociation("careProcessIds", id, checked)
              }
              getLabel={(item, selected) =>
                `${item.name} · ${
                  PROCESS_STATUS_LABELS[item.status] ?? item.status
                }${
                  selected &&
                  ["completed", "cancelled"].includes(item.status)
                    ? " (ya finalizado)"
                    : ""
                }`
              }
              isSelectable={(item) =>
                ["in_progress", "paused"].includes(item.status)
              }
              emptyText={
                form.patientId
                  ? "Este paciente no tiene procesos disponibles."
                  : "Primero seleccioná un paciente."
              }
            />
          </div>
        </div>

        <p className="care-process-hint">
          La sesión representa una atención realizada. No se vincula
          automáticamente con turnos ni eventos.
        </p>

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
                : "Registrar sesión"}
          </button>
        </div>
      </form>
    </section>
  );
}
