import { useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CirclePause,
  CirclePlay,
  Pencil,
  XCircle,
} from "lucide-react";

const STATUS_LABELS = {
  in_progress: "En curso",
  paused: "Pausado",
  completed: "Completado",
  cancelled: "Cancelado",
};

const TIME_ZONE = "America/Argentina/Buenos_Aires";

function formatDate(date) {
  if (!date) return "Sin fecha";

  return new Date(`${date}T12:00:00`).toLocaleDateString("es-AR", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function DetailItem({ label, value }) {
  return (
    <div className="patient-detail-item">
      <span>{label}</span>
      <strong>{value || "Sin información"}</strong>
    </div>
  );
}

export default function CareProcessDetails({
  process,
  patient,
  onBack,
  onEdit,
  onChangeStatus,
}) {
  const [actionError, setActionError] = useState("");
  const [changingStatus, setChangingStatus] = useState(false);

  const actions = {
    in_progress: [
      {
        status: "paused",
        label: "Pausar",
        icon: CirclePause,
        className: "secondary-button",
      },
      {
        status: "completed",
        label: "Completar",
        icon: Check,
        className: "primary-button",
      },
      {
        status: "cancelled",
        label: "Cancelar proceso",
        icon: XCircle,
        className: "secondary-button",
      },
    ],
    paused: [
      {
        status: "in_progress",
        label: "Reanudar",
        icon: CirclePlay,
        className: "primary-button",
      },
      {
        status: "completed",
        label: "Completar",
        icon: Check,
        className: "secondary-button",
      },
      {
        status: "cancelled",
        label: "Cancelar proceso",
        icon: XCircle,
        className: "secondary-button",
      },
    ],
    completed: [
      {
        status: "in_progress",
        label: "Reabrir proceso",
        icon: CirclePlay,
        className: "primary-button",
      },
    ],
    cancelled: [
      {
        status: "in_progress",
        label: "Reabrir proceso",
        icon: CirclePlay,
        className: "primary-button",
      },
    ],
  };

  async function handleStatusChange(status, label) {
    const needsConfirmation = ["completed", "cancelled"].includes(status);

    if (
      needsConfirmation &&
      !window.confirm(`¿Confirmás que querés ${label.toLowerCase()}?`)
    ) {
      return;
    }

    setActionError("");
    setChangingStatus(true);

    try {
      await onChangeStatus(process.id, status);
    } catch (error) {
      setActionError(
        error.message || "No se pudo cambiar el estado del proceso."
      );
    } finally {
      setChangingStatus(false);
    }
  }

  return (
    <section className="panel patient-details-panel">
      <div className="panel-heading">
        <div>
          <span className="patient-details-eyebrow">
            PROCESO DE ATENCIÓN
          </span>
          <h2>{process.name}</h2>
          <p>{patient?.name ?? "Paciente no encontrado"}</p>
        </div>

        <div className="patient-details-actions">
          <button
            type="button"
            className="patient-back-button"
            onClick={onBack}
          >
            <ArrowLeft size={16} />
            Volver
          </button>

          <button
            type="button"
            className="secondary-button"
            onClick={onEdit}
          >
            <Pencil size={15} />
            Editar
          </button>
        </div>
      </div>

      <div className="care-process-status-line">
        <span className={`care-process-status status-${process.status}`}>
          {STATUS_LABELS[process.status]}
        </span>
      </div>

      <div className="patient-details-section">
        <h3>
          <CalendarDays size={17} />
          Información del proceso
        </h3>

        <div className="patient-details-grid">
          <DetailItem label="Paciente" value={patient?.name} />
          <DetailItem
            label="Fecha de inicio"
            value={formatDate(process.startDate)}
          />
          <DetailItem
            label="Fecha de cierre"
            value={formatDate(process.endDate)}
          />
          <DetailItem
            label="Estado"
            value={STATUS_LABELS[process.status]}
          />
        </div>
      </div>

      <div className="patient-details-section">
        <h3>Descripción</h3>
        <div className="patient-detail-notes">
          <p>{process.description || "Sin descripción registrada."}</p>
        </div>
      </div>

      <div className="patient-details-section">
        <h3>Notas</h3>
        <div className="patient-detail-notes">
          <p>{process.notes || "Sin notas registradas."}</p>
        </div>
      </div>

      <div className="patient-details-section">
        <h3>Acciones del proceso</h3>

        <div className="care-process-actions">
          {actions[process.status]?.map((action) => {
            const Icon = action.icon;

            return (
              <button
                key={action.status}
                type="button"
                className={action.className}
                disabled={changingStatus}
                onClick={() =>
                  handleStatusChange(action.status, action.label)
                }
              >
                <Icon size={16} />
                {changingStatus ? "Actualizando..." : action.label}
              </button>
            );
          })}
        </div>

        {actionError && (
          <div className="auth-error" role="alert">
            {actionError}
          </div>
        )}
      </div>
    </section>
  );
}
