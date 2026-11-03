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

export default function Dashboard({ clients, events, onNavigate, onAddClient, onAddEvent }) {
  const appointments = clients.filter((client) => client.date.startsWith("Hoy") || client.date.startsWith("Mañana"));

  return (
    <>
      <PageHeading
        eyebrow="PANEL GENERAL"
        title=" Bienvenido Fran! "
        description="Este es el resumen de tu espacio de bienestar."
      />

      <section className="metrics-grid">
        <MetricCard icon={UsersRound} label="Clientes registrados" value={clients.length} detail="En esta demo" />
        <MetricCard icon={CalendarDays} label="Turnos próximos" value={appointments.length} detail="Hoy y mañana" />
        <MetricCard icon={MapPin} label="Eventos programados" value={events.length} detail="Próximas jornadas" />
        <MetricCard icon={Heart} label="Sesiones registradas" value={clients.reduce((sum, client) => sum + client.visits, 0)} detail="Total de ejemplo" tone="pink" />
      </section>

      <section className="dashboard-grid">
        <div className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h2>Actividad de tu espacio</h2>
              <p>Una vista general de tu actividad</p>
            </div>
            <span className="period-pill">Últimos 7 días <ChevronDown size={14} /></span>
          </div>

          <div className="chart-summary">
            <div>
              <span>Sesiones de ejemplo</span>
              <strong>36 <small>sesiones</small></strong>
            </div>
            <div className="chart-legend"><span /> Actividad semanal</div>
          </div>

          <div className="chart">
            <div className="chart-y-labels"><span>20</span><span>15</span><span>10</span><span>5</span><span>0</span></div>
            <div className="chart-area">
              {[0, 1, 2, 3, 4].map((line) => <div className="chart-gridline" key={line} />)}
              <svg viewBox="0 0 600 180" preserveAspectRatio="none" role="img" aria-label="Gráfico ilustrativo de actividad semanal">
                <defs>
                  <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity=".28" />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity=".015" />
                  </linearGradient>
                </defs>
                <path d="M0 132 C30 120 38 150 70 115 S115 100 145 120 S190 140 220 95 S265 115 295 100 S340 70 365 93 S405 115 440 72 S490 110 520 65 S565 55 600 30 L600 180 L0 180 Z" fill="url(#chartFill)" />
                <path d="M0 132 C30 120 38 150 70 115 S115 100 145 120 S190 140 220 95 S265 115 295 100 S340 70 365 93 S405 115 440 72 S490 110 520 65 S565 55 600 30" fill="none" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </div>
          </div>
          <div className="chart-x-labels"><span>Lun</span><span>Mar</span><span>Mié</span><span>Jue</span><span>Vie</span><span>Sáb</span><span>Dom</span></div>
          <p className="demo-caption">Gráfico ilustrativo · Datos ficticios</p>
        </div>

        <div className="panel appointments-panel">
          <div className="panel-heading">
            <div><h2>Próximos turnos</h2><p>Personas que vas a atender</p></div>
            <button className="text-button" onClick={() => onNavigate("Agenda")}>Ver agenda <ChevronRight size={15} /></button>
          </div>
          <div className="appointment-list">
            {appointments.slice(0, 4).map((client, index) => (
              <div className="appointment-item" key={client.id}>
                <div className={`appointment-avatar avatar-tone-${index % 4}`}><UserRound size={19} /></div>
                <div className="appointment-info">
                  <strong>{client.name}</strong>
                  <span>{client.service}</span>
                  <small><Clock3 size={13} /> {client.date}</small>
                </div>
                <ChevronRight className="list-chevron" size={17} />
              </div>
            ))}
            {appointments.length === 0 && <EmptyState text="No hay turnos coincidentes con la búsqueda." />}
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
        <button className="quick-action" onClick={onAddClient}>
          <span className="quick-icon"><UsersRound size={21} /></span>
          <strong>Nuevo cliente</strong>
          <small>Registrar una persona</small>
          <ChevronRight className="quick-arrow" size={17} />
        </button>
        <button className="quick-action" onClick={onAddEvent}>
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
            <div><h2>Clientes recientes</h2><p>Personas registradas en la demo</p></div>
            <button className="text-button" onClick={() => onNavigate("Clientes")}>Ver todos <ChevronRight size={15} /></button>
          </div>
          <div className="compact-list">
            {clients.slice(0, 4).map((client, index) => (
              <div className="compact-item" key={client.id}>
                <div className={`appointment-avatar avatar-tone-${index % 4}`}><UserRound size={17} /></div>
                <div><strong>{client.name}</strong><span>{client.service}</span></div>
                <small>{client.visits} sesiones</small>
              </div>
            ))}
            {clients.length === 0 && <EmptyState text="No se encontraron clientes." />}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div><h2>Próximos eventos</h2><p>Ferias y jornadas programadas</p></div>
            <button className="text-button" onClick={() => onNavigate("Eventos")}>Ver todos <ChevronRight size={15} /></button>
          </div>
          <div className="event-list">
            {events.slice(0, 3).map((event) => (
              <div className="event-item" key={event.id}>
                <span className="event-dot" />
                <div className="event-main"><strong>{event.name}</strong><span>{event.date} · {event.time}</span><small><MapPin size={12} /> {event.place}</small></div>
                <span className="event-count">{event.people} <small>personas</small></span>
              </div>
            ))}
            {events.length === 0 && <EmptyState text="Todavía no hay eventos registrados." />}
          </div>
        </div>
      </section>
    </>
  );
}
