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

function getLastSevenDays() {
  const today = new Date();
  const days = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - offset);

    const dateKey = getArgentinaDate(date);

    days.push({
      date: dateKey,
      label: date.toLocaleDateString("es-AR", {
        timeZone: TIME_ZONE,
        weekday: "short",
      }).replace(".", ""),
      count: 0,
    });
  }

  return days;
}

function buildChartPath(values, maxValue) {
  const width = 600;
  const height = 180;
  const horizontalStep = width / Math.max(values.length - 1, 1);

  const points = values.map((value, index) => ({
    x: index * horizontalStep,
    y: height - (value / maxValue) * height,
  }));

  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y}`;
  }

  return points.reduce((path, point, index) => {
    if (index === 0) {
      return `M ${point.x} ${point.y}`;
    }

    const previous = points[index - 1];
    const controlX = (previous.x + point.x) / 2;

    return `${path} C ${controlX} ${previous.y}, ${controlX} ${point.y}, ${point.x} ${point.y}`;
  }, "");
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
  patientsLoading,
  patientsError,
  onRetryPatients,
  appointments,
  appointmentsLoading,
  appointmentsError,
  onRetryAppointments,
  sessions,
  events,
  eventContacts,
  eventsLoading,
  eventsError,
  onRetryEvents,
  onNavigate,
  onAddPatient,
  onOpenNewEvent,
  sessionsLoading,
  sessionsError,
  onRetrySessions,
}) {

  const today = getArgentinaDate(new Date());
  const weeklyActivity = getLastSevenDays();

  sessions.forEach((session) => {
    const sessionDate = getArgentinaDate(session.sessionDate);
    const day = weeklyActivity.find((item) => item.date === sessionDate);
  
    if (day) {
      day.count += 1;
    }
  });
  
  const weeklyTotal = weeklyActivity.reduce(
    (total, day) => total + day.count,
    0
  );
  
  const dailyMaximum = Math.max(
    ...weeklyActivity.map((day) => day.count),
    0
  );
  
  const chartScale = Math.max(5, Math.ceil(dailyMaximum / 5) * 5);
  
  const chartPath = buildChartPath(
    weeklyActivity.map((day) => day.count),
    chartScale
  );
  
  const chartAreaPath = `${chartPath} L 600 180 L 0 180 Z`;
  
  const chartLabels = [
    chartScale,
    chartScale * 0.75,
    chartScale * 0.5,
    chartScale * 0.25,
    0,
  ].map((value) => Math.round(value));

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
          value={patientsLoading || patientsError ? "—" : activePatients.length}
          detail="Fichas activas"
        />
        
        <MetricCard
          icon={CalendarDays}
          label="Turnos próximos"
          value={
            appointmentsLoading || appointmentsError
              ? "—"
              : upcomingAppointments.length
          }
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
                {sessionsLoading || sessionsError ? "—" : weeklyTotal}
                <small> sesiones</small>
              </strong>
            </div>
            <div className="chart-legend">
              <span /> Actividad semanal
            </div>
          </div>
          
          {sessionsLoading ? (
            <div className="patient-feedback">
              Cargando actividad...
            </div>
          ) : sessionsError ? (
            <div className="patient-feedback patient-load-error">
              <p>No se pudo cargar la actividad semanal.</p>
              <button
                type="button"
                className="secondary-button"
                onClick={onRetrySessions}
              >
                Reintentar
              </button>
            </div>
          ) : (
            <>
              <div className="chart">
                <div className="chart-y-labels">
                  {chartLabels.map((label, index) => (
                    <span key={index}>{label}</span>
                  ))}
                </div>
          
                <div className="chart-area">
                  {[0, 1, 2, 3, 4].map((line) => (
                    <div className="chart-gridline" key={line} />
                  ))}
          
                  <svg
                    viewBox="0 0 600 180"
                    preserveAspectRatio="none"
                    role="img"
                    aria-label="Cantidad de sesiones realizadas durante los últimos siete días"
                  >
                    <defs>
                      <linearGradient
                        id="chartFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="var(--color-primary)"
                          stopOpacity=".28"
                        />
                        <stop
                          offset="100%"
                          stopColor="var(--color-primary)"
                          stopOpacity=".015"
                        />
                      </linearGradient>
                    </defs>
          
                    {weeklyTotal > 0 && (
                      <>
                        <path
                          d={chartAreaPath}
                          fill="url(#chartFill)"
                        />
                        <path
                          d={chartPath}
                          fill="none"
                          stroke="var(--color-primary)"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                      </>
                    )}
                  </svg>
                </div>
              </div>
          
              <div className="chart-x-labels">
                {weeklyActivity.map((day) => (
                  <span key={day.date}>{day.label}</span>
                ))}
              </div>
          
              {weeklyTotal === 0 && (
                <p className="demo-caption">
                  No hay sesiones registradas en los últimos siete días.
                </p>
              )}
            </>
          )}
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
            {appointmentsLoading ? (
              <p className="patient-feedback">Cargando turnos...</p>
            ) : appointmentsError ? (
              <div className="patient-feedback patient-load-error">
                <p>No se pudieron cargar los próximos turnos.</p>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={onRetryAppointments}
                >
                  Reintentar
                </button>
              </div>
            ) : (
              <>
                {upcomingAppointments.slice(0, 4).map((appointment, index) => {
                  const person = peopleById.get(appointment.personId);
            
                  return (
                    <div className="appointment-item" key={appointment.id}>
                      <div className={`appointment-avatar avatar-tone-${index % 4}`}>
                        <UserRound size={19} />
                      </div>
            
                      <div className="appointment-info">
                        <strong>{getPersonName(person)}</strong>
                        <span>
                          {formatAppointmentDate(appointment.appointmentDate)}
                        </span>
                        <small>
                          <Clock3 size={13} />{" "}
                          {formatAppointmentTime(appointment.appointmentDate)}
                        </small>
                      </div>
            
                      <ChevronRight className="list-chevron" size={17} />
                    </div>
                  );
                })}
            
                {upcomingAppointments.length === 0 && (
                  <EmptyState text="No hay turnos próximos confirmados." />
                )}
              </>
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
            {patientsLoading ? (
              <p className="patient-feedback">Cargando pacientes...</p>
            ) : patientsError ? (
              <div className="patient-feedback patient-load-error">
                <p>No se pudieron cargar los pacientes.</p>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={onRetryPatients}
                >
                  Reintentar
                </button>
              </div>
            ) : (
              <>
                {recentPatients.slice(0, 4).map((patient, index) => (
                  <div className="compact-item" key={patient.id}>
                    <div className={`appointment-avatar avatar-tone-${index % 4}`}>
                      <UserRound size={17} />
                    </div>
            
                    <div>
                      <strong>{getPersonName(patient.person)}</strong>
                      <span>
                        {patient.isActive ? "Paciente activo" : "Paciente inactivo"}
                      </span>
                    </div>
            
                    <small>{patient.sessionCount} sesiones</small>
                  </div>
                ))}
            
                {recentPatients.length === 0 && (
                  <EmptyState text="Todavía no hay pacientes registrados." />
                )}
              </>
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
