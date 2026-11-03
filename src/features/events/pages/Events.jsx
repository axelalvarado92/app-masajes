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

export default function Events({ events, onAddEvent }) {
  return (
    <>
      <PageHeading eyebrow="ACTIVIDADES" title="Eventos y jornadas" description="Organizá ferias, encuentros y registrá a las personas atendidas." action="Nuevo evento" onAction={onAddEvent} />
      <div className="metrics-grid">
        <MetricCard icon={MapPin} label="Eventos registrados" value={events.length} detail="En esta demostración" />
        <MetricCard icon={UsersRound} label="Asistencias estimadas" value={events.reduce((sum, event) => sum + event.people, 0)} detail="Personas por evento" />
        <MetricCard icon={CalendarDays} label="Próximo evento" value={events.length ? events[0].date : "—"} detail={events.length ? events[0].name : "Sin eventos"} />
      </div>
      <div className="events-grid">
        {events.map((event, index) => (
          <article className="event-card" key={event.id}>
            <div className={`event-card-banner banner-${index % 3}`}><div className="event-banner-icon"><Sparkles size={27} /></div><span>JORNADA DE BIENESTAR</span><div className="event-banner-date">{event.date}</div></div>
            <div className="event-card-content"><h2>{event.name}</h2><p><Clock3 size={15} /> {event.time}</p><p><MapPin size={15} /> {event.place}</p><div className="event-card-footer"><span><UsersRound size={16} /> {event.people} asistentes estimados</span><span className="status-pill">{event.people ? "Programado" : "Por definir"}</span></div></div>
          </article>
        ))}
      </div>
      {events.length === 0 && <div className="panel"><EmptyState text="Todavía no hay eventos. Podés crear uno para probar la demo." /></div>}
    </>
  );
}
