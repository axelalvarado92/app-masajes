
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import PageHeading from "../../../components/ui/PageHeading.jsx";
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

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString("es-AR", {
    timeZone: TIME_ZONE,
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
}

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString("es-AR", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

function getPersonName(person) {
  if (!person) return "Persona no encontrada";
  return `${person.firstName} ${person.lastName ?? ""}`.trim();
}

const statusLabels = {
  confirmed: "Confirmado",
  completed: "Completado",
  cancelled: "Cancelado",
  no_show: "No asistió",
};

export default function Agenda({ people, appointments, onAddPatient }) {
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

  const totalDuration = upcomingAppointments.reduce(
    (total, appointment) => total + appointment.durationMinutes,
    0
  );

  return (
    <>
      <PageHeading
        eyebrow="ORGANIZACIÓN"
        title="Agenda"
        description="Consultá tus próximos turnos y organizá las sesiones."
        action="Nuevo paciente"
        onAction={onAddPatient}
      />

      <div className="agenda-layout">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Próximos turnos</h2>
              <p>Reservas confirmadas pendientes de atención</p>
            </div>
            <span className="period-pill">
              <CalendarDays size={14} /> Agenda
            </span>
          </div>

          <div className="agenda-date">
            <button className="icon-button" disabled>
              <ChevronLeft size={18} />
            </button>
            <strong>Próximas reservas</strong>
            <button className="icon-button" disabled>
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="agenda-appointments">
            {upcomingAppointments.map((appointment) => {
              const person = peopleById.get(appointment.personId);

              return (
                <div className="agenda-row" key={appointment.id}>
                  <span className="agenda-time">
                    {formatTime(appointment.appointmentDate)}
                  </span>
                  <span className="agenda-line" />
                  <div className="agenda-card">
                    <div>
                      <strong>{getPersonName(person)}</strong>
                      <span>
                        {formatDate(appointment.appointmentDate)} · {appointment.durationMinutes} min
                      </span>
                    </div>
                    <span className="status-pill">
                      {statusLabels[appointment.status] ?? appointment.status}
                    </span>
                  </div>
                </div>
              );
            })}

            {upcomingAppointments.length === 0 && (
              <EmptyState text="No hay turnos próximos confirmados." />
            )}
          </div>
        </div>

        <div className="panel agenda-side">
          <div className="panel-heading">
            <div>
              <h2>Resumen de agenda</h2>
              <p>Reservas pendientes</p>
            </div>
          </div>

          <div className="agenda-summary">
            <span>Turnos próximos</span>
            <strong>{upcomingAppointments.length}</strong>
            <small>Reservas confirmadas</small>
          </div>

          <div className="agenda-summary soft">
            <span>Tiempo reservado</span>
            <strong>{totalDuration} min</strong>
            <small>Duración acumulada de los turnos</small>
          </div>

          <div className="agenda-note">
            <Sparkles size={18} />
            <p>
              Los turnos y las sesiones se administran por separado.
              Una reserva no se convierte en atención hasta que se registre
              la sesión correspondiente.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
