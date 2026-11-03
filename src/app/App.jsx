import { useState } from "react";
import { useLocation, useNavigate, useRoutes } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout.jsx";
import { createAppRoutes, getPageTitle, routePaths } from "./router/index.jsx";
import Dashboard from "../features/dashboard/pages/Dashboard.jsx";
import Agenda from "../features/appointments/pages/Agenda.jsx";
import Clients from "../features/people/pages/Clients.jsx";
import Events from "../features/events/pages/Events.jsx";
import Statistics from "../features/statistics/pages/Statistics.jsx";
import SettingsPage from "../features/settings/pages/SettingsPage.jsx";
import NotFound from "./pages/NotFound.jsx";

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

function App() {
  const routerNavigate = useNavigate();
  const { pathname } = useLocation();
  const activePage = getPageTitle(pathname);
  const [clients, setClients] = useState(initialClients);
  const [events, setEvents] = useState(initialEvents);
  const [search, setSearch] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#8b5cf6");

  function navigate(page) {
    const path = routePaths[page];

    if (path) {
      routerNavigate(path);
    }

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

  const views = useRoutes(
    createAppRoutes({
      Dashboard: (
        <Dashboard
          clients={filteredClients}
          events={events}
          onNavigate={navigate}
          onAddClient={addDemoClient}
          onAddEvent={addDemoEvent}
        />
      ),

      Agenda: (
        <Agenda
          clients={filteredClients}
          onAddClient={addDemoClient}
        />
      ),

      Clients: (
        <Clients
          clients={filteredClients}
          onAddClient={addDemoClient}
        />
      ),

      Events: (
        <Events
          events={events}
          onAddEvent={addDemoEvent}
        />
      ),

      Statistics: (
        <Statistics
          clients={clients}
          events={events}
        />
      ),

      Settings: (
        <SettingsPage
          primaryColor={primaryColor}
          setPrimaryColor={setPrimaryColor}
        />
      ),

      NotFound: (
        <NotFound onNavigate={navigate} />
      ),
    })
  );

  return (
    <AppLayout
      activePage={activePage}
      search={search}
      onSearchChange={setSearch}
      onClearSearch={() => setSearch("")}
      mobileMenuOpen={mobileMenuOpen}
      onCloseMobileMenu={() => setMobileMenuOpen(false)}
      onOpenMobileMenu={() => setMobileMenuOpen(true)}
      onNotification={() =>
        setNotice("No hay notificaciones nuevas en esta demo.")
      }
      notice={notice}
      onDismissNotice={() => setNotice("")}
      primaryColor={primaryColor}
    >
      {views}
    </AppLayout>
  );
}

export default App;
