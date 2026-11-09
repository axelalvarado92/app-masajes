
import {
  Activity,
  CalendarDays,
  Heart,
  Sparkles,
  UsersRound,
} from "lucide-react";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import MetricCard from "../../../components/ui/MetricCard.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";

const TIME_ZONE = "America/Argentina/Buenos_Aires";

function getArgentinaDate(timestamp) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(timestamp));

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function formatDate(date) {
  if (!date) return "Fecha pendiente";

  return new Date(`${date}T12:00:00-03:00`).toLocaleDateString("es-AR", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "short",
  });
}

export default function Statistics({
  people,
  patients,
  appointments,
  sessions,
  events,
  eventContacts,
}) {
  const today = getArgentinaDate(new Date());

  const activePatients = patients.filter((patient) => patient.isActive);

  const upcomingAppointments = appointments.filter(
    (appointment) =>
      getArgentinaDate(appointment.appointmentDate) >= today &&
      appointment.status === "confirmed"
  );

  const sessionCounts = patients.map((patient) => ({
    patientId: patient.id,
    count: sessions.filter(
      (session) => session.patientId === patient.id
    ).length,
  }));

  const frequencyGroups = [
    {
      label: "Primera visita",
      count: sessionCounts.filter((patient) => patient.count === 1).length,
      color: "frequency-one",
    },
    {
      label: "2 a 5 visitas",
      count: sessionCounts.filter(
        (patient) => patient.count >= 2 && patient.count <= 5
      ).length,
      color: "frequency-two",
    },
    {
      label: "6 o más visitas",
      count: sessionCounts.filter((patient) => patient.count >= 6).length,
      color: "frequency-three",
    },
  ];

  const eventsWithContacts = events
    .map((event) => ({
      ...event,
      contactCount: eventContacts.filter(
        (contact) => contact.eventId === event.id
      ).length,
    }))
    .sort((a, b) => b.contactCount - a.contactCount);

  const peopleCount = people.length;

  return (
    <>
      <PageHeading
        eyebrow="INFORMES"
        title="Estadísticas"
        description="Una visión general de la actividad de tu espacio."
      />

      <div className="metrics-grid">
        <MetricCard
          icon={UsersRound}
          label="Pacientes activos"
          value={activePatients.length}
          detail="Fichas activas"
        />

        <MetricCard
          icon={Activity}
          label="Sesiones realizadas"
          value={sessions.length}
          detail="Atenciones registradas"
        />

        <MetricCard
          icon={CalendarDays}
          label="Próximos turnos"
          value={upcomingAppointments.length}
          detail="Turnos confirmados"
        />

        <MetricCard
          icon={Heart}
          label="Contactos de eventos"
          value={eventContacts.length}
          detail="Personas registradas"
          tone="pink"
        />
      </div>

      <div className="statistics-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Frecuencia de visitas</h2>
              <p>Distribución por cantidad de sesiones</p>
            </div>
          </div>

          <div className="frequency-list">
            {frequencyGroups.map((item) => (
              <div className="frequency-row" key={item.label}>
                <div>
                  <span>{item.label}</span>
                  <strong>{item.count}</strong>
                </div>

                <div className="frequency-track">
                  <span
                    className={item.color}
                    style={{
                      width: `${
                        patients.length
                          ? (item.count / patients.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Actividad por evento</h2>
              <p>Contactos registrados en cada actividad</p>
            </div>
          </div>

          <div className="event-stat-list">
            {eventsWithContacts.map((event) => (
              <div className="event-stat-row" key={event.id}>
                <div>
                  <strong>{event.name}</strong>
                  <span>{formatDate(event.eventDate)}</span>
                </div>

                <strong>
                  {event.contactCount} <small>contactos</small>
                </strong>
              </div>
            ))}

            {events.length === 0 && (
              <EmptyState text="Sin datos de eventos." />
            )}
          </div>
        </div>
      </div>

      <div className="insight-banner">
        <Sparkles size={22} />
        <div>
          <strong>Indicadores en evolución</strong>
          <p>
            Estos indicadores utilizan los datos registrados en la aplicación.
            A medida que incorpores sesiones, pacientes y eventos, podremos
            construir análisis de actividad y frecuencia más completos.
          </p>
        </div>
      </div>

      <p className="demo-caption statistics-caption">
        Datos de demostración. {peopleCount} personas registradas actualmente.
      </p>
    </>
  );
}
