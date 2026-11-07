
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

function formatDate(date) {
  if (!date) return "Fecha pendiente";

  return new Date(`${date}T00:00:00`).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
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

  const nextEvent = [...events]
    .filter((event) => event.date >= new Date().toLocaleDateString("en-CA"))
    .sort((a, b) => a.date.localeCompare(b.date))[0];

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
          value={nextEvent ? formatDate(nextEvent.date) : "—"}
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
                {formatDate(event.date)}
              </div>
            </div>

            <div className="event-card-content">
              <h2>{event.name}</h2>

              <p>
                <Clock3 size={15} />
                {event.time}
              </p>

              <p>
                <MapPin size={15} />
                {event.place}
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
