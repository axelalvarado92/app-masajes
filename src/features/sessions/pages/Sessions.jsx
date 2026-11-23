import { useMemo, useState } from "react";
import {
  CalendarClock,
  Clock3,
  Eye,
  Pencil,
  UserRound,
} from "lucide-react";

import PageHeading from "../../../components/ui/PageHeading.jsx";
import MetricCard from "../../../components/ui/MetricCard.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import SessionForm from "../components/SessionForm.jsx";
import SessionDetails from "../components/SessionDetails.jsx";

const TIME_ZONE = "America/Argentina/Buenos_Aires";

function formatDateTime(value) {
  if (!value) return "—";

  return new Date(value).toLocaleString("es-AR", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Sessions({
  sessions,
  patients,
  people,
  treatments,
  bodyAreas,
  processes,
  loading,
  loadError,
  onRetry,
  onCreateSession,
  onUpdateSession,
  saving,
}) {
  const [patientFilter, setPatientFilter] = useState("all");
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [editingSessionId, setEditingSessionId] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const patientsById = useMemo(() => {
    const peopleById = new Map(
      people.map((person) => [person.id, person])
    );

    return new Map(
      patients.map((patient) => {
        const person = peopleById.get(patient.personId);

        return [
          patient.id,
          {
            ...patient,
            person,
            name: person
              ? `${person.firstName} ${person.lastName ?? ""}`.trim()
              : "Paciente no encontrado",
          },
        ];
      })
    );
  }, [patients, people]);

  const patientOptions = [...patientsById.values()].filter(
    (patient) => patient.person
  );

  const rows = sessions.map((session) => ({
    ...session,
    patient: patientsById.get(session.patientId),
  }));

  const visibleSessions = rows.filter(
    (session) =>
      patientFilter === "all" || session.patientId === patientFilter
  );

  const selectedSession = rows.find(
    (session) => session.id === selectedSessionId
  );

  const editingSession = rows.find(
    (session) => session.id === editingSessionId
  );

  const currentMonthCount = sessions.filter((session) => {
    const date = new Date(session.sessionDate);
    const now = new Date();

    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth()
    );
  }).length;

  function handleEdit(session) {
    setSelectedSessionId(null);
    setShowCreateForm(false);
    setEditingSessionId(session.id);
  }

  async function handleCreateSubmit(formData) {
    await onCreateSession(formData);
    setShowCreateForm(false);
  }

  async function handleEditSubmit(formData) {
    await onUpdateSession(editingSessionId, formData);
    setEditingSessionId(null);
  }

  if (selectedSession) {
    return (
      <SessionDetails
        session={selectedSession}
        patient={selectedSession.patient}
        treatments={treatments}
        bodyAreas={bodyAreas}
        processes={processes}
        onBack={() => setSelectedSessionId(null)}
        onEdit={() => handleEdit(selectedSession)}
      />
    );
  }

  const formIsOpen = showCreateForm || Boolean(editingSession);

  return (
    <>
      <PageHeading
        eyebrow="ATENCIÓN"
        title="Sesiones"
        description="Registrá las atenciones realizadas y su relación con tratamientos y procesos."
        action={!formIsOpen ? "Registrar sesión" : undefined}
        onAction={() => setShowCreateForm(true)}
      />

      {showCreateForm && (
        <SessionForm
          patients={patientOptions}
          treatments={treatments}
          bodyAreas={bodyAreas}
          processes={processes}
          onSubmit={handleCreateSubmit}
          onCancel={() => setShowCreateForm(false)}
          saving={saving}
        />
      )}

      {editingSession && (
        <SessionForm
          key={editingSession.id}
          initialData={editingSession}
          patients={patientOptions}
          treatments={treatments}
          bodyAreas={bodyAreas}
          processes={processes}
          onSubmit={handleEditSubmit}
          onCancel={() => setEditingSessionId(null)}
          saving={saving}
        />
      )}

      {!formIsOpen && (
        <>
          <div className="metrics-grid clients-metrics">
            <MetricCard
              icon={CalendarClock}
              label="Sesiones registradas"
              value={loading ? "—" : sessions.length}
              detail="Atenciones realizadas"
            />

            <MetricCard
              icon={Clock3}
              label="Este mes"
              value={loading ? "—" : currentMonthCount}
              detail="Sesiones del mes actual"
            />
          </div>

          <div className="panel table-panel">
            <div className="panel-heading patient-directory-heading">
              <div>
                <h2>Registro de sesiones</h2>
                <p>Historial de atenciones realizadas</p>
              </div>

              <div className="care-process-filters">
                <select
                  aria-label="Filtrar por paciente"
                  value={patientFilter}
                  onChange={(event) => setPatientFilter(event.target.value)}
                >
                  <option value="all">Todos los pacientes</option>
                  {patientOptions.map((patient) => (
                    <option key={patient.id} value={patient.id}>
                      {patient.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="patient-feedback">
                Cargando sesiones...
              </div>
            ) : loadError ? (
              <div className="patient-feedback patient-load-error">
                <p>{loadError}</p>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={onRetry}
                >
                  Reintentar
                </button>
              </div>
            ) : (
              <>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Fecha y hora</th>
                        <th>Paciente</th>
                        <th>Duración</th>
                        <th>Tratamientos</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>

                    <tbody>
                      {visibleSessions.map((session, index) => {
                        const treatmentNames = session.treatmentIds
                          .map(
                            (id) =>
                              treatments.find((item) => item.id === id)?.name
                          )
                          .filter(Boolean);

                        return (
                          <tr key={session.id}>
                            <td>
                              <div className="table-person">
                                <div
                                  className={`appointment-avatar avatar-tone-${index % 4}`}
                                >
                                  <CalendarClock size={17} />
                                </div>
                                <strong>
                                  {formatDateTime(session.sessionDate)}
                                </strong>
                              </div>
                            </td>

                            <td>
                              <div className="table-person">
                                <UserRound size={15} />
                                <span>
                                  {session.patient?.name ??
                                    "Paciente no encontrado"}
                                </span>
                              </div>
                            </td>

                            <td>{session.durationMinutes} min</td>

                            <td>
                              {treatmentNames.length > 0
                                ? treatmentNames.join(", ")
                                : "—"}
                            </td>

                            <td>
                              <div className="patient-row-actions">
                                <button
                                  type="button"
                                  className="icon-button"
                                  title="Ver sesión"
                                  aria-label="Ver sesión"
                                  onClick={() =>
                                    setSelectedSessionId(session.id)
                                  }
                                >
                                  <Eye size={16} />
                                </button>

                                <button
                                  type="button"
                                  className="icon-button"
                                  title="Editar sesión"
                                  aria-label="Editar sesión"
                                  onClick={() => handleEdit(session)}
                                >
                                  <Pencil size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {visibleSessions.length === 0 && (
                  <EmptyState
                    text={
                      sessions.length === 0
                        ? "Todavía no hay sesiones registradas."
                        : "No hay sesiones para el paciente seleccionado."
                    }
                  />
                )}
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}