
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";

function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("es-AR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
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
  const today = new Date().toLocaleDateString("en-CA");

  const peopleById = new Map(people.map((person) => [person.id, person]));

  const upcomingAppointments = appointments
    .filter((appointment) =>
      appointment.date >= today && appointment.status === "confirmed"
    )
    .sort((a, b) =>
      `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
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
                    {appointment.time}
                  </span>
                  <span className="agenda-line" />
                  <div className="agenda-card">
                    <div>
                      <strong>{getPersonName(person)}</strong>
                      <span>
                        {formatDate(appointment.date)} · {appointment.durationMinutes} min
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
