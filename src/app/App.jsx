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
import useDemoData from "./hooks/useDemoData.js";

function App() {
  const routerNavigate = useNavigate();
  const { pathname } = useLocation();
  const activePage = getPageTitle(pathname);
  const [search, setSearch] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#8b5cf6");

  const { clients, events, addDemoClient, addDemoEvent } = useDemoData(setNotice);

  function navigate(page) {
    const path = routePaths[page];

    if (path) {
      routerNavigate(path);
    }

    setMobileMenuOpen(false);
    setNotice("");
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
