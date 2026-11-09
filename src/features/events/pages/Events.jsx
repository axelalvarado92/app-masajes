
import {
  CalendarDays,
  Clock3,
  MapPin,
  Sparkles,
  UsersRound,
} from "lucide-react";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import MetricCard from "../../../components/ui/MetricCard.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";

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

function getPersonName(person) {
  if (!person) return "Persona no encontrada";

  return `${person.firstName} ${person.lastName ?? ""}`.trim();
}

const eventStatusLabels = {
  planned: "Programado",
  completed: "Finalizado",
  cancelled: "Cancelado",
};

export default function Events({ events, eventContacts, people, onAddEvent }) {
  const peopleById = new Map(people.map((person) => [person.id, person]));

  const eventsWithContacts = events.map((event) => {
    const contacts = eventContacts
      .filter((contact) => contact.eventId === event.id)
      .map((contact) => ({
        ...contact,
        person: peopleById.get(contact.personId),
      }));

    return {
      ...event,
      contacts,
    };
  });

  const totalContacts = eventContacts.length;
  const today = getArgentinaDate(new Date());

  const nextEvent = [...events]
    .filter(
      (event) =>
        event.status === "planned" &&
        event.eventDate >= today
    )
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate))[0];

  return (
    <>
      <PageHeading
        eyebrow="ACTIVIDADES"
        title="Eventos y jornadas"
        description="Organizá ferias, encuentros y registrá a las personas interesadas."
        action="Nuevo evento"
        onAction={onAddEvent}
      />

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
              <h2>{event.name}</h2>

              {event.description && <p>{event.description}</p>}

              <p>
                <Clock3 size={15} />
                {formatEventTime(event)}
              </p>

              <p>
                <MapPin size={15} />
                {event.location || "Lugar pendiente"}
              </p>

              <div className="event-card-footer">
                <span>
                  <UsersRound size={16} />
                  {event.contacts.length} contactos
                </span>

                <span className="status-pill">
                  {eventStatusLabels[event.status] ?? "Sin estado"}
                </span>
              </div>

              {event.contacts.length > 0 && (
                <div className="event-contacts">
                  <strong>Personas registradas</strong>
                  <p>
                    {event.contacts
                      .map((contact) => getPersonName(contact.person))
                      .join(", ")}
                  </p>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      {events.length === 0 && (
        <div className="panel">
          <EmptyState text="Todavía no hay eventos. Podés crear uno para probar la demo." />
        </div>
      )}
    </>
  );
}
