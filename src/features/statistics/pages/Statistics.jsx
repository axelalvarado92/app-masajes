import {
  Activity,
  Heart,
  MapPin,
  Sparkles,
  UsersRound,
} from "lucide-react";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import MetricCard from "../../../components/ui/MetricCard.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";

export default function Statistics({ clients, events }) {
  const sessions = clients.reduce((sum, client) => sum + client.visits, 0);
  return (
    <>
      <PageHeading eyebrow="INFORMES" title="Estadísticas" description="Una visión general de la actividad de tu espacio." />
      <div className="metrics-grid">
        <MetricCard icon={UsersRound} label="Clientes" value={clients.length} detail="Datos de demostración" />
        <MetricCard icon={Activity} label="Sesiones" value={sessions} detail="Suma de visitas de ejemplo" />
        <MetricCard icon={MapPin} label="Eventos" value={events.length} detail="Actividades registradas" />
        <MetricCard icon={Heart} label="Asistencias" value={events.reduce((sum, event) => sum + event.people, 0)} detail="Estimación ficticia" tone="pink" />
      </div>
      <div className="statistics-grid">
        <div className="panel">
          <div className="panel-heading"><div><h2>Frecuencia de visitas</h2><p>Distribución de ejemplo</p></div></div>
          <div className="frequency-list">
            {[
              { label: "Primera visita", count: clients.filter((client) => client.visits <= 1).length, color: "frequency-one" },
              { label: "2 a 5 visitas", count: clients.filter((client) => client.visits >= 2 && client.visits <= 5).length, color: "frequency-two" },
              { label: "6 o más visitas", count: clients.filter((client) => client.visits >= 6).length, color: "frequency-three" },
            ].map((item) => <div className="frequency-row" key={item.label}><div><span>{item.label}</span><strong>{item.count}</strong></div><div className="frequency-track"><span className={item.color} style={{ width: `${clients.length ? item.count / clients.length * 100 : 0}%` }} /></div></div>)}
          </div>
        </div>
        <div className="panel">
          <div className="panel-heading"><div><h2>Actividad por evento</h2><p>Asistencias de ejemplo</p></div></div>
          <div className="event-stat-list">
            {events.map((event) => <div className="event-stat-row" key={event.id}><div><strong>{event.name}</strong><span>{event.date}</span></div><strong>{event.people} <small>personas</small></strong></div>)}
            {events.length === 0 && <EmptyState text="Sin datos de eventos." />}
          </div>
        </div>
      </div>
      <div className="insight-banner"><Sparkles size={22} /><div><strong>Posibilidad para una próxima versión</strong><p>Podremos detectar clientes que hace tiempo no reservan, medir qué eventos atraen más personas y analizar la frecuencia de las sesiones cuando haya datos reales.</p></div></div>
      <p className="demo-caption statistics-caption">Todos los datos y gráficos de esta pantalla son ilustrativos; no representan actividad real.</p>
    </>
  );
}
