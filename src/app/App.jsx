
import { useState } from "react";
import { useLocation, useNavigate, useRoutes } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout.jsx";
import { createAppRoutes, getPageTitle, routePaths } from "./router/index.jsx";
import Dashboard from "../features/dashboard/pages/Dashboard.jsx";
import Agenda from "../features/appointments/pages/Agenda.jsx";
import Patients from "../features/people/pages/Clients.jsx";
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

  const {
    people,
    patients,
    appointments,
    sessions,
    events,
    eventContacts,
    addDemoPatient,
    addDemoEvent,
  } = useDemoData(setNotice);

  function navigate(page) {
    const path = routePaths[page];

    if (path) {
      routerNavigate(path);
    }

    setMobileMenuOpen(false);
    setNotice("");
  }

  const filteredPeople = people.filter((person) =>
    `${person.firstName} ${person.lastName ?? ""} ${person.phone ?? ""} ${person.email ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const views = useRoutes(
    createAppRoutes({
      Dashboard: (
        <Dashboard
          people={people}
          patients={patients}
          appointments={appointments}
          sessions={sessions}
          events={events}
          eventContacts={eventContacts}
          onNavigate={navigate}
          onAddPatient={addDemoPatient}
          onAddEvent={addDemoEvent}
        />
      ),

      Agenda: (
        <Agenda
          people={filteredPeople}
          appointments={appointments}
        />
      ),

      Patients: (
        <Patients
          people={filteredPeople}
          patients={patients}
          sessions={sessions}
          onAddPatient={addDemoPatient}
        />
      ),

      Events: (
        <Events
          events={events}
          eventContacts={eventContacts}
          people={people}
          onAddEvent={addDemoEvent}
        />
      ),

      Statistics: (
        <Statistics
          people={people}
          patients={patients}
          appointments={appointments}
          sessions={sessions}
          events={events}
          eventContacts={eventContacts}
        />
      ),

      Settings: (
        <SettingsPage />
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
    >
      {views}
    </AppLayout>
  );
}

export default App;
