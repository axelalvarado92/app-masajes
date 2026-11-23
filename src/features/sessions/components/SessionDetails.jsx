import {
  ArrowLeft,
  CalendarClock,
  Clock3,
  Pencil,
  UserRound,
} from "lucide-react";

const TIME_ZONE = "America/Argentina/Buenos_Aires";

const PROCESS_STATUS_LABELS = {
  in_progress: "En curso",
  paused: "Pausado",
  completed: "Completado",
  cancelled: "Cancelado",
};

function formatDateTime(value) {
  if (!value) return "Sin fecha";

  return new Date(value).toLocaleString("es-AR", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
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

function AssociationList({ items, emptyText, renderItem }) {
  if (items.length === 0) {
    return (
      <div className="patient-detail-notes">
        <p>{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="session-detail-associations">
      {items.map(renderItem)}
    </div>
  );
}

export default function SessionDetails({
  session,
  patient,
  treatments,
  bodyAreas,
  processes,
  onBack,
  onEdit,
}) {
  const sessionTreatments = session.treatmentIds
    .map((id) => treatments.find((item) => item.id === id))
    .filter(Boolean);

  const sessionBodyAreas = session.bodyAreaIds
    .map((id) => bodyAreas.find((item) => item.id === id))
    .filter(Boolean);

  const sessionProcesses = session.careProcessIds
    .map((id) => processes.find((item) => item.id === id))
    .filter(Boolean);

  return (
    <section className="panel patient-details-panel">
      <div className="panel-heading">
        <div>
          <span className="patient-details-eyebrow">
            REGISTRO DE ATENCIÓN
          </span>
          <h2>Detalle de sesión</h2>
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

      <div className="patient-details-section">
        <h3>
          <CalendarClock size={17} />
          Información de la sesión
        </h3>

        <div className="patient-details-grid">
          <DetailItem
            label="Paciente"
            value={patient?.name}
          />

          <DetailItem
            label="Fecha y hora"
            value={formatDateTime(session.sessionDate)}
          />

          <DetailItem
            label="Duración"
            value={`${session.durationMinutes} minutos`}
          />

          <DetailItem
            label="Tipo de registro"
            value="Atención realizada"
          />
        </div>
      </div>

      <div className="patient-details-section">
        <h3>
          <Clock3 size={17} />
          Tratamientos realizados
        </h3>

        <AssociationList
          items={sessionTreatments}
          emptyText="No se registraron tratamientos para esta sesión."
          renderItem={(item) => (
            <span key={item.id} className="session-detail-tag">
              {item.name}
              {!item.isActive ? " (inactivo)" : ""}
            </span>
          )}
        />
      </div>

      <div className="patient-details-section">
        <h3>
          <UserRound size={17} />
          Zonas corporales
        </h3>

        <AssociationList
          items={sessionBodyAreas}
          emptyText="No se registraron zonas corporales para esta sesión."
          renderItem={(item) => (
            <span key={item.id} className="session-detail-tag">
              {item.name}
              {!item.isActive ? " (inactiva)" : ""}
            </span>
          )}
        />
      </div>

      <div className="patient-details-section">
        <h3>Procesos relacionados</h3>

        <AssociationList
          items={sessionProcesses}
          emptyText="Esta sesión no está vinculada a ningún proceso."
          renderItem={(item) => (
            <span key={item.id} className="session-detail-tag">
              {item.name} · {PROCESS_STATUS_LABELS[item.status] ?? item.status}
            </span>
          )}
        />
      </div>

      <div className="patient-details-section">
        <h3>Notas</h3>

        <div className="patient-detail-notes">
          <p>{session.notes || "Sin notas registradas."}</p>
        </div>
      </div>
    </section>
  );
}
