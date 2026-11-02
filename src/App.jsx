
import { useState } from "react";
import {
  Activity,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Heart,
  LayoutDashboard,
  MapPin,
  Menu,
  Plus,
  Search,
  Settings,
  Sparkles,
  Star,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";

import "./App.css";
import "./styles/theme.css";

const initialClients = [
  { id: 1, name: "Camila Rojas", service: "Masaje relajante", date: "Hoy, 10:30", visits: 8 },
  { id: 2, name: "Lucas Herrera", service: "Masaje descontracturante", date: "Hoy, 12:00", visits: 4 },
  { id: 3, name: "Fernanda López", service: "Masaje terapéutico", date: "Hoy, 14:30", visits: 12 },
  { id: 4, name: "Martín Torres", service: "Masaje relajante", date: "Mañana, 09:00", visits: 2 },
  { id: 5, name: "Sofía Martínez", service: "Masaje descontracturante", date: "Mañana, 11:00", visits: 6 },
];

const initialEvents = [
  { id: 1, name: "Feria de Bienestar", date: "18 nov", time: "09:00 – 17:00", place: "Centro Cultural", people: 24 },
  { id: 2, name: "Jornada de Masajes", date: "22 nov", time: "10:00 – 16:00", place: "Espacio Holístico", people: 16 },
  { id: 3, name: "Encuentro Salud y Equilibrio", date: "29 nov", time: "09:00 – 18:00", place: "Club de Campo", people: 32 },
];

const navigation = [
  { label: "Inicio", icon: LayoutDashboard },
  { label: "Agenda", icon: CalendarDays },
  { label: "Clientes", icon: UsersRound },
  { label: "Eventos", icon: MapPin },
  { label: "Estadísticas", icon: ChartNoAxesColumnIncreasing },
];

function App() {
  const [activePage, setActivePage] = useState("Inicio");
  const [clients, setClients] = useState(initialClients);
  const [events, setEvents] = useState(initialEvents);
  const [search, setSearch] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#8b5cf6");

  function navigate(page) {
    setActivePage(page);
    setMobileMenuOpen(false);
    setNotice("");
  }

  function addDemoClient() {
    const name = window.prompt("Nombre del cliente:");
    if (!name?.trim()) return;

    setClients((current) => [
      {
        id: Date.now(),
        name: name.trim(),
        service: "Sin sesiones registradas",
        date: "Cliente nuevo",
        visits: 0,
      },
      ...current,
    ]);
    setNotice(`Cliente ${name.trim()} agregado a los datos de prueba.`);
  }

  function addDemoEvent() {
    const name = window.prompt("Nombre del evento:");
    if (!name?.trim()) return;

    setEvents((current) => [
      {
        id: Date.now(),
        name: name.trim(),
        date: "Por definir",
        time: "Horario pendiente",
        place: "Lugar pendiente",
        people: 0,
      },
      ...current,
    ]);
    setNotice(`Evento ${name.trim()} agregado a los datos de prueba.`);
  }

  const filteredClients = clients.filter((client) =>
    `${client.name} ${client.service}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      className="app-shell"
      style={{
        "--color-primary": primaryColor,
        "--color-primary-hover": primaryColor,
        "--color-primary-light": primaryColor,
      }}
    >
      <aside className={`sidebar ${mobileMenuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <img src="/logo-masajes.png" alt="Fn Masajes" />
          </div>
          <div>
            <strong>Fn Masajes</strong>
            <span>Masajes & Bienestar</span>
          </div>
          <button
            className="icon-button mobile-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Cerrar menú"
          >
            <X size={20} />
          </button>
        </div>

        <span className="nav-caption">MENÚ PRINCIPAL</span>
        <nav className="navigation">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${activePage === label ? "active" : ""}`}
              onClick={() => navigate(label)}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{label}</span>
              {activePage === label && <span className="active-dot" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><Heart size={18} /></div>
            <strong>Un momento para vos</strong>
            <p>Organizá tu trabajo y dedicá más tiempo a lo importante.</p>
          </div>
          <button
            className={`nav-item settings-item ${activePage === "Configuración" ? "active" : ""}`}
            onClick={() => navigate("Configuración")}
          >
            <Settings size={19} strokeWidth={1.8} />
            <span>Configuración</span>
          </button>
          <div className="profile">
            <div className="avatar avatar-owner">SB</div>
            <div className="profile-info">
              <strong>Tu espacio</strong>
              <span>Cuenta de demostración</span>
            </div>
            <ChevronDown size={16} />
          </div>
        </div>
      </aside>

      {mobileMenuOpen && (
        <button
          className="mobile-overlay"
          aria-label="Cerrar menú"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <button
            className="icon-button mobile-menu-button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Abrir menú"
          >
            <Menu size={22} />
          </button>

          <div className="breadcrumb">
            <span>Tu espacio</span>
            <ChevronRight size={14} />
            <strong>{activePage}</strong>
          </div>

          <div className="topbar-actions">
            <label className="search-box">
              <Search size={18} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar clientes..."
                aria-label="Buscar clientes"
              />
              {search && (
                <button className="search-clear" onClick={() => setSearch("")} aria-label="Limpiar búsqueda">
                  <X size={15} />
                </button>
              )}
            </label>
            <button
              className="notification-button"
              onClick={() => setNotice("No hay notificaciones nuevas en esta demo.")}
              aria-label="Notificaciones"
            >
              <Activity size={19} />
              <span />
            </button>
            <div className="avatar avatar-owner top-avatar">SB</div>
          </div>
        </header>

        <div className="page-content">
          {notice && (
            <div className="notice">
              <span>{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Cerrar aviso"><X size={16} /></button>
            </div>
          )}

          {activePage === "Inicio" && (
            <Dashboard
              clients={filteredClients}
              events={events}
              onNavigate={navigate}
              onAddClient={addDemoClient}
              onAddEvent={addDemoEvent}
            />
          )}

          {activePage === "Agenda" && (
            <Agenda clients={filteredClients} onAddClient={addDemoClient} />
          )}

          {activePage === "Clientes" && (
            <Clients clients={filteredClients} onAddClient={addDemoClient} />
          )}

          {activePage === "Eventos" && (
            <Events events={events} onAddEvent={addDemoEvent} />
          )}

          {activePage === "Estadísticas" && <Statistics clients={clients} events={events} />}

          {activePage === "Configuración" && (
            <section className="settings-page">
              <div className="page-heading">
                <div>
                  <span className="eyebrow">PERSONALIZACIÓN</span>
                  <h1>Configuración</h1>
                  <p>Elegí el color principal de tu espacio.</p>
                </div>
              </div>
          
              <div className="panel color-settings">
                <div className="color-preview">
                  <span
                    className="color-preview-swatch"
                    style={{ backgroundColor: primaryColor }}
                  />
                  <div>
                    <strong>Color principal</strong>
                    <p>{primaryColor.toUpperCase()}</p>
                  </div>
                </div>
          
                <label className="color-picker-label" htmlFor="primary-color">
                  Elegí un color
                </label>
          
                <input
                  id="primary-color"
                  className="color-picker"
                  type="color"
                  value={primaryColor}
                  onChange={(event) => setPrimaryColor(event.target.value)}
                />
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action, onAction }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action && (
        <button className="primary-button" onClick={onAction}>
          <Plus size={17} />
          {action}
        </button>
      )}
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, detail, tone = "violet" }) {
  return (
    <article className="metric-card">
      <div className={`metric-icon ${tone}`}><Icon size={21} strokeWidth={1.8} /></div>
      <div className="metric-info">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
    </article>
  );
}

function Dashboard({ clients, events, onNavigate, onAddClient, onAddEvent }) {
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

function Agenda({ clients, onAddClient }) {
  return (
    <>
      <PageHeading eyebrow="ORGANIZACIÓN" title="Agenda" description="Consultá tus próximos turnos y organizá las sesiones." action="Registrar turno" onAction={onAddClient} />
      <div className="agenda-layout">
        <div className="panel">
          <div className="panel-heading"><div><h2>Próximas sesiones</h2><p>Turnos de ejemplo</p></div><span className="period-pill"><CalendarDays size={14} /> Noviembre</span></div>
          <div className="agenda-date"><button className="icon-button"><ChevronLeft size={18} /></button><strong>Semana del 17 al 23 de noviembre</strong><button className="icon-button"><ChevronRight size={18} /></button></div>
          <div className="agenda-days">
            {["Lun|17", "Mar|18", "Mié|19", "Jue|20", "Vie|21", "Sáb|22", "Dom|23"].map((day, index) => {
              const [label, number] = day.split("|");
              return <div key={day} className={`agenda-day ${index === 1 ? "selected" : ""}`}><span>{label}</span><strong>{number}</strong></div>;
            })}
          </div>
          <div className="agenda-appointments">
            {clients.map((client, index) => (
              <div className="agenda-row" key={client.id}>
                <span className="agenda-time">{["10:30", "12:00", "14:30", "09:00", "11:00"][index % 5]}</span>
                <span className="agenda-line" />
                <div className="agenda-card">
                  <div><strong>{client.name}</strong><span>{client.service}</span></div>
                  <span className="status-pill">Programado</span>
                </div>
              </div>
            ))}
            {clients.length === 0 && <EmptyState text="No hay turnos que coincidan con la búsqueda." />}
          </div>
        </div>
        <div className="panel agenda-side">
          <div className="panel-heading"><div><h2>Resumen del día</h2><p>Vista ilustrativa</p></div></div>
          <div className="agenda-summary"><span>Turnos de ejemplo</span><strong>{clients.length}</strong><small>Personas en el listado</small></div>
          <div className="agenda-summary soft"><span>Tiempo estimado</span><strong>{clients.length * 60} min</strong><small>Asumiendo una hora por sesión</small></div>
          <div className="agenda-note"><Sparkles size={18} /><p>Más adelante podremos agregar duración, ubicación, estado del turno y recordatorios.</p></div>
        </div>
      </div>
    </>
  );
}

function Clients({ clients, onAddClient }) {
  return (
    <>
      <PageHeading eyebrow="RELACIONES" title="Clientes" description="Consultá las fichas y el historial de las personas atendidas." action="Nuevo cliente" onAction={onAddClient} />
      <div className="metrics-grid clients-metrics">
        <MetricCard icon={UsersRound} label="Resultados" value={clients.length} detail="Con los filtros actuales" />
        <MetricCard icon={Heart} label="Sesiones acumuladas" value={clients.reduce((sum, client) => sum + client.visits, 0)} detail="En estos datos de ejemplo" tone="pink" />
        <MetricCard icon={Star} label="Visitas promedio" value={clients.length ? (clients.reduce((sum, client) => sum + client.visits, 0) / clients.length).toFixed(1) : "0"} detail="Por persona" />
      </div>
      <div className="panel table-panel">
        <div className="panel-heading"><div><h2>Directorio de clientes</h2><p>Información ficticia para explorar la interfaz</p></div></div>
        <div className="table-scroll"><table><thead><tr><th>Cliente</th><th>Última actividad</th><th>Servicio habitual</th><th>Sesiones</th><th>Estado</th></tr></thead><tbody>
          {clients.map((client, index) => <tr key={client.id}><td><div className="table-person"><div className={`appointment-avatar avatar-tone-${index % 4}`}><UserRound size={17} /></div><strong>{client.name}</strong></div></td><td>{client.date}</td><td>{client.service}</td><td>{client.visits}</td><td><span className={`table-status ${client.visits === 0 ? "new" : ""}`}>{client.visits === 0 ? "Nuevo" : "Registrado"}</span></td></tr>)}
        </tbody></table></div>
        {clients.length === 0 && <EmptyState text="No hay clientes que coincidan con la búsqueda." />}
      </div>
    </>
  );
}

function Events({ events, onAddEvent }) {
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

function Statistics({ clients, events }) {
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

function EmptyState({ text }) {
  return <div className="empty-state"><Search size={19} /><span>{text}</span></div>;
}

export default App;
