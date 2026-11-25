import {
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  ChevronDown,
  ChevronRight,
  Clock3,
  Heart,
  MapPin,
  UserRound,
  UsersRound,
} from "lucide-react";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import MetricCard from "../../../components/ui/MetricCard.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";

const TIME_ZONE = "America/Argentina/Buenos_Aires";

function getArgentinaDate(timestamp) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(timestamp));
}

function formatDate(date) {
  if (!date) return "Fecha pendiente";

  return new Date(`${date}T12:00:00-03:00`).toLocaleDateString("es-AR", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "short",
  });
}

function formatAppointmentDate(timestamp) {
  return new Date(timestamp).toLocaleDateString("es-AR", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "short",
  });
}

function formatAppointmentTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString("es-AR", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

function formatEventTime(event) {
  if (event.startTime && event.endTime) {
    return `${event.startTime} – ${event.endTime}`;
  }

  if (event.startTime) return `Desde ${event.startTime}`;
  if (event.endTime) return `Hasta ${event.endTime}`;

  return "Horario pendiente";
}

function getPersonName(person) {
  if (!person) return "Persona no encontrada";
  return `${person.firstName} ${person.lastName ?? ""}`.trim();
}

export default function Dashboard({
  people,
  patients,
  appointments,
  sessions,
  events,
  eventContacts,
  eventsLoading,
  eventsError,
  onRetryEvents,
  onNavigate,
  onAddPatient,
  onOpenNewEvent,
}) {

  const today = getArgentinaDate(new Date());

  const peopleById = new Map(people.map((person) => [person.id, person]));

  const upcomingAppointments = appointments
    .filter((appointment) =>
      getArgentinaDate(appointment.appointmentDate) >= today &&
      appointment.status === "confirmed"
    )
    .sort((a, b) =>
      a.appointmentDate.localeCompare(b.appointmentDate)
    );

  const activePatients = patients.filter((patient) => patient.isActive);

  const recentPatients = patients
    .map((patient) => {
      const patientSessions = sessions
        .filter((session) => session.patientId === patient.id)
        .sort((a, b) => b.sessionDate.localeCompare(a.sessionDate));

      return {
        ...patient,
        person: peopleById.get(patient.personId),
        sessionCount: patientSessions.length,
        lastSession: patientSessions[0]?.sessionDate ?? null,
      };
    })
    .sort((a, b) =>
      (b.lastSession ?? "").localeCompare(a.lastSession ?? "")
    );

  const upcomingEvents = events
    .filter(
      (event) =>
        event.status === "planned" &&
        event.eventDate >= today
    )
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate));

  return (
    <>
      <PageHeading
        eyebrow="PANEL GENERAL"
        title="Bienvenido Fran!"
        description="Este es el resumen de tu espacio de masajes."
      />
      <section className="metrics-grid">
        <MetricCard
          icon={UsersRound}
          label="Pacientes activos"
          value={activePatients.length}
          detail="Fichas activas"
        />
        <MetricCard
          icon={CalendarDays}
          label="Turnos próximos"
          value={upcomingAppointments.length}
          detail="Pendientes de atención"
        />
        <MetricCard
          icon={MapPin}
          label="Eventos programados"
          value={
            eventsLoading
              ? "—"
              : events.filter((event) => event.status === "planned").length
          }
          detail="Jornadas planificadas"
        />
        <MetricCard
          icon={Heart}
          label="Sesiones registradas"
          value={sessions.length}
          detail="Atenciones realizadas"
          tone="pink"
        />
      </section>

      <section className="dashboard-grid">
        <div className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h2>Actividad de tu espacio</h2>
              <p>Una vista general de tu actividad</p>
            </div>
            <span className="period-pill">
              Últimos 7 días <ChevronDown size={14} />
            </span>
          </div>

          <div className="chart-summary">
            <div>
              <span>Sesiones registradas</span>
              <strong>
                {sessions.length} <small>sesiones</small>
              </strong>
            </div>
            <div className="chart-legend">
              <span /> Actividad semanal
            </div>
          </div>

          <div className="chart">
            <div className="chart-y-labels">
              <span>20</span>
              <span>15</span>
              <span>10</span>
              <span>5</span>
              <span>0</span>
            </div>
            <div className="chart-area">
              {[0, 1, 2, 3, 4].map((line) => (
                <div className="chart-gridline" key={line} />
              ))}
              <svg
                viewBox="0 0 600 180"
                preserveAspectRatio="none"
                role="img"
                aria-label="Gráfico ilustrativo de actividad semanal"
              >
                <defs>
                  <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity=".28" />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity=".015" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 132 C30 120 38 150 70 115 S115 100 145 120 S190 140 220 95 S265 115 295 100 S340 70 365 93 S405 115 440 72 S490 110 520 65 S565 55 600 30 L600 180 L0 180 Z"
                  fill="url(#chartFill)"
                />
                <path
                  d="M0 132 C30 120 38 150 70 115 S115 100 145 120 S190 140 220 95 S265 115 295 100 S340 70 365 93 S405 115 440 72 S490 110 520 65 S565 55 600 30"
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
          <div className="chart-x-labels">
            <span>Lun</span><span>Mar</span><span>Mié</span><span>Jue</span>
            <span>Vie</span><span>Sáb</span><span>Dom</span>
          </div>
          <p className="demo-caption">
            Gráfico ilustrativo · La serie todavía no está conectada a datos diarios
          </p>
        </div>

        <div className="panel appointments-panel">
          <div className="panel-heading">
            <div>
              <h2>Próximos turnos</h2>
              <p>Personas que vas a atender</p>
            </div>
            <button className="text-button" onClick={() => onNavigate("Agenda")}>
              Ver agenda <ChevronRight size={15} />
            </button>
          </div>
          <div className="appointment-list">
            {upcomingAppointments.slice(0, 4).map((appointment, index) => {
              const person = peopleById.get(appointment.personId);

              return (
                <div className="appointment-item" key={appointment.id}>
                  <div className={`appointment-avatar avatar-tone-${index % 4}`}>
                    <UserRound size={19} />
                  </div>
                  <div className="appointment-info">
                    <strong>{getPersonName(person)}</strong>
                    <span>{formatAppointmentDate(appointment.appointmentDate)}</span>
                    <small>
                      <Clock3 size={13} /> {formatAppointmentTime(appointment.appointmentDate)}
                    </small>
                  </div>
                  <ChevronRight className="list-chevron" size={17} />
                </div>
              );
            })}
            {upcomingAppointments.length === 0 && (
              <EmptyState text="No hay turnos próximos confirmados." />
            )}
          </div>
        </div>
      </section>

      <section className="quick-actions">
        <button className="quick-action primary-action" onClick={() => onNavigate("Agenda")}>
          <span className="quick-icon"><CalendarDays size={21} /></span>
          <strong>Organizar agenda</strong>
          <small>Consultar turnos</small>
          <ChevronRight className="quick-arrow" size={17} />
        </button>
        <button className="quick-action" onClick={onAddPatient}>
          <span className="quick-icon"><UsersRound size={21} /></span>
          <strong>Nuevo paciente</strong>
          <small>Crear ficha de paciente</small>
          <ChevronRight className="quick-arrow" size={17} />
        </button>
        <button
          className="quick-action"
          onClick={onOpenNewEvent}
        >
          <span className="quick-icon"><MapPin size={21} /></span>
          <strong>Nuevo evento</strong>
          <small>Crear una jornada</small>
          <ChevronRight className="quick-arrow" size={17} />
        </button>
        <button className="quick-action" onClick={() => onNavigate("Estadísticas")}>
          <span className="quick-icon"><ChartNoAxesColumnIncreasing size={21} /></span>
          <strong>Ver estadísticas</strong>
          <small>Revisar actividad</small>
          <ChevronRight className="quick-arrow" size={17} />
        </button>
      </section>

      <section className="bottom-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Pacientes recientes</h2>
              <p>Fichas y actividad registrada</p>
            </div>
            <button className="text-button" onClick={() => onNavigate("Pacientes")}>
              Ver todos <ChevronRight size={15} />
            </button>
          </div>
          <div className="compact-list">
            {recentPatients.slice(0, 4).map((patient, index) => (
              <div className="compact-item" key={patient.id}>
                <div className={`appointment-avatar avatar-tone-${index % 4}`}>
                  <UserRound size={17} />
                </div>
                <div>
                  <strong>{getPersonName(patient.person)}</strong>
                  <span>{patient.isActive ? "Paciente activo" : "Paciente inactivo"}</span>
                </div>
                <small>{patient.sessionCount} sesiones</small>
              </div>
            ))}
            {recentPatients.length === 0 && (
              <EmptyState text="Todavía no hay pacientes registrados." />
            )}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Próximos eventos</h2>
              <p>Ferias y jornadas programadas</p>
            </div>
            <button className="text-button" onClick={() => onNavigate("Eventos")}>
              Ver todos <ChevronRight size={15} />
            </button>
          </div>
          <div className="event-list">
            {eventsLoading ? (
              <p>Cargando eventos...</p>
            ) : eventsError ? (
              <div>
                <p>{eventsError}</p>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={onRetryEvents}
                >
                  Reintentar
                </button>
              </div>
            ) : (
              <>
                {upcomingEvents.slice(0, 3).map((event) => {
                  const contactCount = eventContacts.filter(
                    (contact) => contact.eventId === event.id
                  ).length;
          
                  return (
                    <div className="event-item" key={event.id}>
                      <span className="event-dot" />
          
                      <div className="event-main">
                        <strong>{event.name}</strong>
                        <span>
                          {formatDate(event.eventDate)} · {formatEventTime(event)}
                        </span>
                        <small>
                          <MapPin size={12} /> {event.location || "Lugar pendiente"}
                        </small>
                      </div>
          
                      <span className="event-count">
                        {contactCount} <small>contactos</small>
                      </span>
                    </div>
                  );
                })}
          
                {upcomingEvents.length === 0 && (
                  <EmptyState text="Todavía no hay eventos próximos programados." />
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
