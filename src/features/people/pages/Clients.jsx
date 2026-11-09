
import {
  Heart,
  Star,
  UserRound,
  UsersRound,
} from "lucide-react";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import MetricCard from "../../../components/ui/MetricCard.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";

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
  onAddPatient,
}) {
  const peopleById = new Map(people.map((person) => [person.id, person]));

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

  const totalSessions = patientRows.reduce(
    (total, patient) => total + patient.sessionCount,
    0
  );

  const averageSessions = patientRows.length
    ? (totalSessions / patientRows.length).toFixed(1)
    : "0";

  return (
    <>
      <PageHeading
        eyebrow="RELACIONES"
        title="Pacientes"
        description="Consultá las fichas y el historial de las personas atendidas."
        action="Nuevo paciente"
        onAction={onAddPatient}
      />

      <div className="metrics-grid clients-metrics">
        <MetricCard
          icon={UsersRound}
          label="Pacientes"
          value={patientRows.length}
          detail="Con los filtros actuales"
        />
        <MetricCard
          icon={Heart}
          label="Sesiones acumuladas"
          value={totalSessions}
          detail="Atenciones registradas"
          tone="pink"
        />
        <MetricCard
          icon={Star}
          label="Sesiones promedio"
          value={averageSessions}
          detail="Por paciente"
        />
      </div>

      <div className="panel table-panel">
        <div className="panel-heading">
          <div>
            <h2>Directorio de pacientes</h2>
            <p>Fichas vinculadas a sus datos personales</p>
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Última sesión</th>
                <th>Contacto</th>
                <th>Sesiones</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {patientRows.map((patient, index) => (
                <tr key={patient.id}>
                  <td>
                    <div className="table-person">
                      <div className={`appointment-avatar avatar-tone-${index % 4}`}>
                        <UserRound size={17} />
                      </div>
                      <strong>{getPersonName(patient.person)}</strong>
                    </div>
                  </td>
                  <td>{formatDate(patient.lastSession)}</td>
                  <td>
                    {patient.person.phone || patient.person.email || "Sin contacto"}
                  </td>
                  <td>{patient.sessionCount}</td>
                  <td>
                    <span className={`table-status ${!patient.isActive ? "new" : ""}`}>
                      {patient.isActive ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {patientRows.length === 0 && (
          <EmptyState text="No hay pacientes que coincidan con la búsqueda." />
        )}
      </div>
    </>
  );
}
