
import { useState } from "react";
import {
  Heart,
  Star,
  UserRound,
  UsersRound,
  Eye,
  Pencil,
  UserRoundX,
  UserRoundCheck,
} from "lucide-react";

import PageHeading from "../../../components/ui/PageHeading.jsx";
import MetricCard from "../../../components/ui/MetricCard.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import PatientForm from "../components/PatientForm.jsx";
import PatientDetails from "../components/PatientDetails.jsx";

const TIME_ZONE = "America/Argentina/Buenos_Aires";

function formatDate(timestamp) {
  if (!timestamp) return "Sin sesiones";

  return new Date(timestamp).toLocaleDateString("es-AR", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getPersonName(person) {
  if (!person) return "Persona no encontrada";

  return `${person.firstName} ${person.lastName ?? ""}`.trim();
}

export default function Patients({
  people,
  patients,
  sessions,
  loading,
  loadError,
  onRetry,
  onAddPatient,
  showCreateForm,
  onCancelCreate,
  onCreatePatient,
  onEditPatient,
  onSetPatientActive,
  savingPatient,
}) {
  const [statusFilter, setStatusFilter] = useState("active");
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [editingPatientId, setEditingPatientId] = useState(null);

  const peopleById = new Map(
    people.map((person) => [person.id, person])
  );

  const patientRows = patients
    .map((patient) => {
      const patientSessions = sessions
        .filter((session) => session.patientId === patient.id)
        .sort((a, b) =>
          b.sessionDate.localeCompare(a.sessionDate)
        );

      return {
        ...patient,
        person: peopleById.get(patient.personId),
        sessionCount: patientSessions.length,
        lastSession: patientSessions[0]?.sessionDate ?? null,
      };
    })
    .filter((patient) => patient.person);

  const activePatients = patientRows.filter(
    (patient) => patient.isActive
  );

  const inactivePatients = patientRows.filter(
    (patient) => !patient.isActive
  );

  const visiblePatients =
    statusFilter === "active"
      ? activePatients
      : inactivePatients;

  const totalSessions = activePatients.reduce(
    (total, patient) => total + patient.sessionCount,
    0
  );

  const averageSessions = activePatients.length
    ? (totalSessions / activePatients.length).toFixed(1)
    : "0";

  const selectedPatient = patientRows.find(
    (patient) => patient.id === selectedPatientId
  );

  const editingPatient = patientRows.find(
    (patient) => patient.id === editingPatientId
  );

  function handleEdit(patient) {
    setSelectedPatientId(null);
    setEditingPatientId(patient.id);
  }

  async function handleToggleActive(patient) {
    const action = patient.isActive ? "desactivar" : "reactivar";

    const confirmed = window.confirm(
      `¿Estás seguro de que querés ${action} a ${getPersonName(patient.person)}?`
    );

    if (!confirmed) return;

    await onSetPatientActive(patient.id, !patient.isActive);
  }

  async function handleEditSubmit(formData) {
    await onEditPatient(editingPatientId, formData);
    setEditingPatientId(null);
  }

  if (selectedPatient) {
    return (
      <PatientDetails
        patient={selectedPatient}
        onBack={() => setSelectedPatientId(null)}
        onEdit={() => handleEdit(selectedPatient)}
      />
    );
  }

  return (
    <>
      <PageHeading
        eyebrow="RELACIONES"
        title="Pacientes"
        description="Consultá y administrá las fichas de las personas atendidas."
        action={!showCreateForm && !editingPatient ? "Nuevo paciente" : undefined}
        onAction={onAddPatient}
      />

      {showCreateForm && (
        <PatientForm
          onSubmit={onCreatePatient}
          onCancel={onCancelCreate}
          saving={savingPatient}
        />
      )}

      {editingPatient && (
        <PatientForm
          key={JSON.stringify([
            editingPatient.id,
            editingPatient.person.firstName,
            editingPatient.person.lastName,
            editingPatient.person.phone,
            editingPatient.person.email,
            editingPatient.birthDate,
            editingPatient.administrativeNotes,
            editingPatient.person.marketingConsent,
          ])}
          initialData={{
            firstName: editingPatient.person.firstName ?? "",
            lastName: editingPatient.person.lastName ?? "",
            phone: editingPatient.person.phone ?? "",
            email: editingPatient.person.email ?? "",
            birthDate: editingPatient.birthDate ?? "",
            administrativeNotes:
              editingPatient.administrativeNotes ?? "",
            marketingConsent: editingPatient.person.marketingConsent ?? false,
          }}
          onSubmit={handleEditSubmit}
          onCancel={() => setEditingPatientId(null)}
          saving={savingPatient}
        />
      )}

      {!showCreateForm && !editingPatient && (
        <>
          <div className="metrics-grid clients-metrics">
            <MetricCard
              icon={UsersRound}
              label="Pacientes activos"
              value={loading ? "—" : activePatients.length}
              detail="Fichas activas"
            />

            <MetricCard
              icon={Heart}
              label="Sesiones acumuladas"
              value={loading ? "—" : totalSessions}
              detail="Atenciones registradas"
              tone="pink"
            />

            <MetricCard
              icon={Star}
              label="Sesiones promedio"
              value={loading ? "—" : averageSessions}
              detail="Por paciente activo"
            />
          </div>

          <div className="panel table-panel">
            <div className="panel-heading patient-directory-heading">
              <div>
                <h2>Directorio de pacientes</h2>
                <p>Fichas vinculadas a sus datos personales</p>
              </div>

              <div className="patient-filter">
                <button
                  type="button"
                  className={statusFilter === "active" ? "active" : ""}
                  onClick={() => setStatusFilter("active")}
                >
                  Activos ({activePatients.length})
                </button>

                <button
                  type="button"
                  className={statusFilter === "inactive" ? "active" : ""}
                  onClick={() => setStatusFilter("inactive")}
                >
                  Inactivos ({inactivePatients.length})
                </button>
              </div>
            </div>

            {loading ? (
              <div className="patient-feedback">
                Cargando pacientes...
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
                        <th>Paciente</th>
                        <th>Última sesión</th>
                        <th>Contacto</th>
                        <th>Sesiones</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>

                    <tbody>
                      {visiblePatients.map((patient, index) => (
                        <tr key={patient.id}>
                          <td>
                            <div className="table-person">
                              <div
                                className={`appointment-avatar avatar-tone-${index % 4}`}
                              >
                                <UserRound size={17} />
                              </div>

                              <strong>
                                {getPersonName(patient.person)}
                              </strong>
                            </div>
                          </td>

                          <td>{formatDate(patient.lastSession)}</td>

                          <td>
                            {patient.person.phone ||
                              patient.person.email ||
                              "Sin contacto"}
                          </td>

                          <td>{patient.sessionCount}</td>

                          <td>
                            <span
                              className={`table-status ${
                                !patient.isActive ? "new" : ""
                              }`}
                            >
                              {patient.isActive ? "Activo" : "Inactivo"}
                            </span>
                          </td>

                          <td>
                            <div className="patient-row-actions">
                              <button
                                type="button"
                                className="icon-button"
                                title="Ver detalle"
                                aria-label="Ver detalle"
                                onClick={() =>
                                  setSelectedPatientId(patient.id)
                                }
                              >
                                <Eye size={16} />
                              </button>

                              <button
                                type="button"
                                className="icon-button"
                                title="Editar paciente"
                                aria-label="Editar paciente"
                                onClick={() => handleEdit(patient)}
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                type="button"
                                className="icon-button"
                                title={
                                  patient.isActive
                                    ? "Desactivar paciente"
                                    : "Reactivar paciente"
                                }
                                aria-label={
                                  patient.isActive
                                    ? "Desactivar paciente"
                                    : "Reactivar paciente"
                                }
                                onClick={() =>
                                  handleToggleActive(patient)
                                }
                              >
                                {patient.isActive ? (
                                  <UserRoundX size={16} />
                                ) : (
                                  <UserRoundCheck size={16} />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {visiblePatients.length === 0 && (
                  <EmptyState
                    text={
                      statusFilter === "active"
                        ? "No hay pacientes activos."
                        : "No hay pacientes inactivos."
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
