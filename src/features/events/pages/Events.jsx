import { useState } from "react";
import {
  CalendarDays,
  Clock3,
  MapPin,
  Pencil,
  Sparkles,
  UsersRound,
} from "lucide-react";

import PageHeading from "../../../components/ui/PageHeading.jsx";
import MetricCard from "../../../components/ui/MetricCard.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import EventForm from "../components/EventForm.jsx";
import EventContactForm from "../components/EventContactForm.jsx";

const TIME_ZONE = "America/Argentina/Buenos_Aires";

function getArgentinaDate(value) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(value));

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
    year: "numeric",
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

const eventStatusLabels = {
  planned: "Programado",
  completed: "Finalizado",
  cancelled: "Cancelado",
};

export default function Events({
  events,
  eventContacts,
  people,
  loading,
  loadError,
  onRetry,
  onCreateEvent,
  onUpdateEvent,
  onChangeEventStatus,
  onCreateEventContact,
  onUpdateEventContact,
  onRemoveEventContact,
  saving,
  createFormRequest,
}) {
  const [showCreateForm, setShowCreateForm] = useState(
    () => createFormRequest > 0
  );
  const [editingEvent, setEditingEvent] = useState(null);
  const [actionError, setActionError] = useState("");

  const totalContacts = eventContacts.length;
  const today = getArgentinaDate(new Date());

  const nextEvent = [...events]
    .filter(
      (event) =>
        event.status === "planned" &&
        event.eventDate >= today
    )
    .sort((a, b) => {
      const dateComparison = a.eventDate.localeCompare(b.eventDate);

      if (dateComparison !== 0) return dateComparison;

      return (a.startTime ?? "").localeCompare(b.startTime ?? "");
    })[0];

  async function handleCreate(eventData) {
    await onCreateEvent(eventData);
    setShowCreateForm(false);
  }

  async function handleUpdate(eventData) {
    await onUpdateEvent(editingEvent.id, eventData);
    setEditingEvent(null);
  }

  async function handleStatusChange(eventId, status) {
    setActionError("");

    try {
      await onChangeEventStatus(eventId, status);
    } catch (error) {
      setActionError(
        error.message || "No se pudo actualizar el estado del evento."
      );
    }
  }

  function openCreateForm() {
    setEditingEvent(null);
    setShowCreateForm(true);
    setActionError("");
  }

  function openEditForm(event) {
    setShowCreateForm(false);
    setEditingEvent(event);
    setActionError("");
  }

  function closeForm() {
    if (saving) return;

    setShowCreateForm(false);
    setEditingEvent(null);
  }

  const peopleById = new Map(
    people.map((person) => [person.id, person])
  );

  const eventsWithContacts = events.map((event) => ({
    ...event,
    contacts: eventContacts
      .filter((contact) => contact.eventId === event.id)
      .map((contact) => ({
        ...contact,
        person: peopleById.get(contact.personId),
      })),
  }));

  return (
    <>
      <PageHeading
        eyebrow="ACTIVIDADES"
        title="Eventos y jornadas"
        description="Organizá ferias, encuentros y registrá a las personas interesadas."
        action="Nuevo evento"
        onAction={openCreateForm}
      />

      {showCreateForm && (
        <EventForm
          onSubmit={handleCreate}
          onCancel={closeForm}
          saving={saving}
        />
      )}

      {editingEvent && (
        <EventForm
          key={editingEvent.id}
          initialData={editingEvent}
          onSubmit={handleUpdate}
          onCancel={closeForm}
          saving={saving}
        />
      )}

      {actionError && (
        <p className="patient-feedback error" role="alert">
          {actionError}
        </p>
      )}

      <div className="metrics-grid">
        <MetricCard
          icon={MapPin}
          label="Eventos registrados"
          value={events.length}
          detail="Actividades organizadas"
        />

        <MetricCard
          icon={UsersRound}
          label="Contactos registrados"
          value={totalContacts}
          detail="Personas vinculadas a eventos"
        />

        <MetricCard
          icon={CalendarDays}
          label="Próximo evento"
          value={nextEvent ? formatDate(nextEvent.eventDate) : "—"}
          detail={nextEvent?.name ?? "Sin eventos próximos"}
        />
      </div>

      {loading ? (
        <div className="panel">
          <p>Cargando eventos...</p>
        </div>
      ) : loadError ? (
        <div className="panel patient-load-error">
          <p>{loadError}</p>
          <button
            type="button"
            className="secondary-button"
            onClick={onRetry}
          >
            Reintentar
          </button>
        </div>
      ) : eventsWithContacts.length === 0 ? (
        <div className="panel">
          <EmptyState text="Todavía no hay eventos registrados. Podés crear el primero." />
        </div>
      ) : (
        <div className="events-grid">
          {eventsWithContacts.map((event, index) => (
            <article className="event-card" key={event.id}>
              <div className={`event-card-banner banner-${index % 3}`}>
                <div className="event-banner-icon">
                  <Sparkles size={27} />
                </div>

                <span>JORNADA DE BIENESTAR</span>

                <div className="event-banner-date">
                  {formatDate(event.eventDate)}
                </div>
              </div>

              <div className="event-card-content">
                <div className="event-card-title-row">
                  <h2>{event.name}</h2>

                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => openEditForm(event)}
                    disabled={saving}
                    aria-label={`Editar evento ${event.name}`}
                    title="Editar evento"
                  >
                    <Pencil size={16} />
                  </button>
                </div>

                {event.description && <p>{event.description}</p>}

                <p>
                  <Clock3 size={15} />
                  {formatEventTime(event)}
                </p>

                <p>
                  <MapPin size={15} />
                  {event.location || "Lugar pendiente"}
                </p>

                {event.notes && (
                  <div className="event-internal-notes">
                    <strong>Notas internas</strong>
                    <p>{event.notes}</p>
                  </div>
                )}

                <div className="event-card-footer">
                  <span>
                    <UsersRound size={16} />
                    {event.contacts.length} contactos
                  </span>

                  <span className={`status-pill status-${event.status}`}>
                    {eventStatusLabels[event.status] ?? "Sin estado"}
                  </span>
                </div>

                <label className="event-status-control">
                  Cambiar estado
                  <select
                    value={event.status}
                    onChange={(changeEvent) =>
                      handleStatusChange(
                        event.id,
                        changeEvent.target.value
                      )
                    }
                    disabled={saving}
                  >
                    <option value="planned">Programado</option>
                    <option value="completed">Finalizado</option>
                    <option value="cancelled">Cancelado</option>
                  </select>
                </label>

                <EventContactForm
                  eventId={event.id}
                  people={people}
                  contacts={event.contacts}
                  saving={saving}
                  onAdd={onCreateEventContact}
                  onUpdate={onUpdateEventContact}
                  onRemove={onRemoveEventContact}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}