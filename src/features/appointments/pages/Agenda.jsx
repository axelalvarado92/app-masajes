import { useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  RotateCcw,
  Sparkles,
  UserPlus,
  UserX,
  X,
} from "lucide-react";

import PageHeading from "../../../components/ui/PageHeading.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import PersonForm from "../components/PersonForm.jsx";
import AppointmentForm from "../components/AppointmentForm.jsx";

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

export default function Agenda({
  people,
  appointments,
  loading,
  loadError,
  onRetry,
  onCreatePerson,
  onCreateAppointment,
  onUpdateAppointment,
  onChangeAppointmentStatus,
  savingAppointment,
  savingPerson,
}) {
  const [formMode, setFormMode] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [initialPersonId, setInitialPersonId] = useState("");
  const [actionError, setActionError] = useState("");

  const today = getArgentinaDate(new Date());
  const peopleById = new Map(
    people.map((person) => [person.id, person])
  );

  const upcomingAppointments = appointments
    .filter(
      (appointment) =>
        getArgentinaDate(appointment.appointmentDate) >= today &&
        appointment.status !== "completed"
    )
    .sort(
      (a, b) =>
        new Date(a.appointmentDate).getTime() -
        new Date(b.appointmentDate).getTime()
    );

  const confirmedAppointments = upcomingAppointments.filter(
    (appointment) => appointment.status === "confirmed"
  );

  const totalDuration = confirmedAppointments.reduce(
    (total, appointment) => total + appointment.durationMinutes,
    0
  );

  function openCreateAppointment() {
    setSelectedAppointment(null);
    setInitialPersonId("");
    setActionError("");
    setFormMode("appointment");
  }

  function openCreatePerson() {
    setActionError("");
    setFormMode("person");
  }

  function openEditAppointment(appointment) {
    setSelectedAppointment(appointment);
    setInitialPersonId("");
    setActionError("");
    setFormMode("appointment");
  }

  function closeForm() {
    setFormMode("");
    setSelectedAppointment(null);
    setInitialPersonId("");
  }

  async function handleCreatePerson(personData) {
    const person = await onCreatePerson(personData);

    setInitialPersonId(person.id);
    setSelectedAppointment(null);
    setFormMode("appointment");
  }

  async function handleSaveAppointment(appointmentData) {
    if (selectedAppointment) {
      await onUpdateAppointment(
        selectedAppointment.id,
        appointmentData
      );
    } else {
      await onCreateAppointment(appointmentData);
    }

    closeForm();
  }

  async function handleStatusChange(appointmentId, status) {
    setActionError("");

    try {
      await onChangeAppointmentStatus(appointmentId, status);
    } catch (error) {
      console.error("Error al actualizar turno:", error);
      setActionError(
        error.message || "No se pudo actualizar el estado del turno."
      );
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="ORGANIZACIÓN"
        title="Agenda"
        description="Consultá tus próximos turnos y organizá las sesiones."
        action="Nuevo turno"
        onAction={openCreateAppointment}
      />

      <div className="agenda-toolbar">
        <button
          type="button"
          className="agenda-secondary-button"
          onClick={openCreatePerson}
        >
          <UserPlus size={16} />
          Nueva persona
        </button>
      </div>

      {formMode === "person" && (
        <PersonForm
          onSubmit={handleCreatePerson}
          onCancel={closeForm}
          saving={savingPerson}
        />
      )}

      {formMode === "appointment" && (
        <AppointmentForm
          people={people}
          appointment={selectedAppointment}
          initialPersonId={initialPersonId}
          onSubmit={handleSaveAppointment}
          onCancel={closeForm}
          saving={savingAppointment}
        />
      )}

      {actionError && (
        <p className="patient-feedback error" role="alert">
          {actionError}
        </p>
      )}

      <div className="agenda-layout">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Próximos turnos</h2>
              <p>Reservas pendientes de atención</p>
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

          {loading ? (
            <EmptyState text="Cargando turnos..." />
          ) : loadError ? (
            <div className="agenda-error">
              <p>{loadError}</p>
              <button
                type="button"
                className="agenda-secondary-button"
                onClick={onRetry}
              >
                Reintentar
              </button>
            </div>
          ) : (
            <div className="agenda-appointments">
              {upcomingAppointments.map((appointment) => {
                const person = peopleById.get(appointment.personId);
                const isConfirmed =
                  appointment.status === "confirmed";

                return (
                  <div
                    className="agenda-row"
                    key={appointment.id}
                  >
                    <span className="agenda-time">
                      {formatTime(appointment.appointmentDate)}
                    </span>

                    <span className="agenda-line" />

                    <div className="agenda-card">
                      <div className="agenda-card-content">
                        <div>
                          <strong>{getPersonName(person)}</strong>
                          <span>
                            {formatDate(appointment.appointmentDate)} ·{" "}
                            {appointment.durationMinutes} min
                          </span>
                        </div>

                        {appointment.notes && (
                          <p className="agenda-appointment-notes">
                            {appointment.notes}
                          </p>
                        )}
                      </div>

                      <div className="agenda-card-footer">
                        <span
                          className={`status-pill status-${appointment.status}`}
                        >
                          {statusLabels[appointment.status] ??
                            appointment.status}
                        </span>

                        <div className="agenda-actions">
                          {isConfirmed && (
                            <>
                              <button
                                type="button"
                                className="icon-button"
                                title="Editar turno"
                                aria-label="Editar turno"
                                disabled={savingAppointment}
                                onClick={() =>
                                  openEditAppointment(appointment)
                                }
                              >
                                <Pencil size={15} />
                              </button>

                              <button
                                type="button"
                                className="icon-button"
                                title="Completar turno"
                                aria-label="Completar turno"
                                disabled={savingAppointment}
                                onClick={() =>
                                  handleStatusChange(
                                    appointment.id,
                                    "completed"
                                  )
                                }
                              >
                                <Check size={16} />
                              </button>

                              <button
                                type="button"
                                className="icon-button"
                                title="Cancelar turno"
                                aria-label="Cancelar turno"
                                disabled={savingAppointment}
                                onClick={() =>
                                  handleStatusChange(
                                    appointment.id,
                                    "cancelled"
                                  )
                                }
                              >
                                <X size={16} />
                              </button>

                              <button
                                type="button"
                                className="icon-button"
                                title="Registrar ausencia"
                                aria-label="Registrar ausencia"
                                disabled={savingAppointment}
                                onClick={() =>
                                  handleStatusChange(
                                    appointment.id,
                                    "no_show"
                                  )
                                }
                              >
                                <UserX size={16} />
                              </button>
                            </>
                          )}

                          {(appointment.status === "cancelled" ||
                            appointment.status === "no_show") && (
                            <button
                              type="button"
                              className="icon-button"
                              title="Recuperar compromiso"
                              aria-label="Recuperar compromiso"
                              disabled={savingAppointment}
                              onClick={() =>
                                handleStatusChange(
                                  appointment.id,
                                  "confirmed"
                                )
                              }
                            >
                              <RotateCcw size={16} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {upcomingAppointments.length === 0 && (
                <EmptyState text="No hay turnos próximos." />
              )}
            </div>
          )}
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
            <strong>{confirmedAppointments.length}</strong>
            <small>Reservas confirmadas</small>
          </div>

          <div className="agenda-summary soft">
            <span>Tiempo reservado</span>
            <strong>{totalDuration} min</strong>
            <small>Duración acumulada de los turnos confirmados</small>
          </div>

          <div className="agenda-note">
            <Sparkles size={18} />
            <p>
              Los turnos y las sesiones se administran por separado.
              Una reserva no se convierte en atención hasta que se
              registre la sesión correspondiente.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}