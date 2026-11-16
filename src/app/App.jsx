
import { useCallback, useEffect, useState } from "react";
import {
  useLocation,
  useNavigate,
  useRoutes,
} from "react-router-dom";

import AppLayout from "../components/layout/AppLayout.jsx";

import {
  createAppRoutes,
  getPageTitle,
  routePaths,
} from "./router/index.jsx";

import Dashboard from "../features/dashboard/pages/Dashboard.jsx";
import Agenda from "../features/appointments/pages/Agenda.jsx";
import Patients from "../features/people/pages/Clients.jsx";
import Events from "../features/events/pages/Events.jsx";
import Statistics from "../features/statistics/pages/Statistics.jsx";
import SettingsPage from "../features/settings/pages/SettingsPage.jsx";
import NotFound from "./pages/NotFound.jsx";

import useDemoData from "./hooks/useDemoData.js";
import { useAuth } from "./providers/AuthContext.js";

import {
  getPatients,
  createPatient,
  updatePatient,
  setPatientActive,
} from "../services/patients/patientService.js";

import {
  LoginScreen,
  AuthLoading,
  AccessDenied,
} from "../features/auth/pages/AuthScreen.jsx";

function App() {
  const { loading, session, isAdmin, signOut } = useAuth();

  if (loading) {
    return <AuthLoading />;
  }

  if (!session) {
    return <LoginScreen />;
  }

  if (!isAdmin) {
    return <AccessDenied />;
  }

  return (
    <AuthenticatedApp
      user={session.user}
      onSignOut={signOut}
    />
  );
}

function AuthenticatedApp({ user, onSignOut }) {
  const routerNavigate = useNavigate();
  const { pathname } = useLocation();
  const activePage = getPageTitle(pathname);

  const [search, setSearch] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const [patientPeople, setPatientPeople] = useState([]);
  const [patientRecords, setPatientRecords] = useState([]);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [patientsError, setPatientsError] = useState("");
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [savingPatient, setSavingPatient] = useState(false);

  const {
    people,
    patients,
    appointments,
    sessions,
    events,
    eventContacts,
    addDemoEvent,
  } = useDemoData(setNotice);

  const loadPatients = useCallback(async () => {
    setPatientsLoading(true);
    setPatientsError("");

    try {
      const data = await getPatients();

      setPatientPeople(data.people);
      setPatientRecords(data.patients);

      return true;
    } catch (error) {
      console.error("Error al cargar pacientes:", error);

      setPatientsError(
        "No se pudieron cargar los pacientes desde Supabase."
      );

      return false;
    } finally {
      setPatientsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function initializePatients() {
      try {
        const data = await getPatients();

        if (!active) return;

        setPatientPeople(data.people);
        setPatientRecords(data.patients);
      } catch (error) {
        if (!active) return;

        console.error("Error al cargar pacientes:", error);

        setPatientsError(
          "No se pudieron cargar los pacientes desde Supabase."
        );
      } finally {
        if (active) {
          setPatientsLoading(false);
        }
      }
    }

    initializePatients();

    return () => {
      active = false;
    };
  }, []);

  function navigate(page) {
    const path = routePaths[page];

    if (path) {
      routerNavigate(path);
    }

    setMobileMenuOpen(false);
    setNotice("");
  }

  function openPatientForm() {
    navigate("Pacientes");
    setShowPatientForm(true);
  }

  function closePatientForm() {
    if (savingPatient) return;

    setShowPatientForm(false);
  }

  async function handleCreatePatient(patientData) {
    setSavingPatient(true);

    try {
      await createPatient(patientData);

      setShowPatientForm(false);

      const refreshed = await loadPatients();

      setNotice(
        refreshed
          ? "Paciente registrado correctamente."
          : "El paciente fue registrado, pero no se pudo actualizar el listado. Intentá recargarlo."
      );
    } finally {
      setSavingPatient(false);
    }
  }

  async function handleUpdatePatient(patientId, patientData) {
    setSavingPatient(true);

    try {
      await updatePatient(patientId, patientData);

      const refreshed = await loadPatients();

      if (!refreshed) {
        throw new Error(
          "Los cambios se guardaron, pero no se pudo actualizar el listado."
        );
      }

      setNotice("Paciente actualizado correctamente.");
    } finally {
      setSavingPatient(false);
    }
  }

  async function handleSetPatientActive(patientId, isActive) {
    try {
      await setPatientActive(patientId, isActive);

      const refreshed = await loadPatients();

      setNotice(
        refreshed
          ? isActive
            ? "Paciente reactivado correctamente."
            : "Paciente desactivado correctamente."
          : "El estado se actualizó, pero no se pudo refrescar el listado."
      );
    } catch (error) {
      console.error("Error al actualizar estado del paciente:", error);

      setNotice(
        "No se pudo actualizar el estado del paciente. Intentá nuevamente."
      );
    }
  }

  const filteredPeople = people.filter((person) =>
    `${person.firstName} ${person.lastName ?? ""} ${person.phone ?? ""} ${person.email ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredPatientPeople = patientPeople.filter((person) =>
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
          onAddPatient={openPatientForm}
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
          people={filteredPatientPeople}
          patients={patientRecords}
          sessions={sessions}
          loading={patientsLoading}
          loadError={patientsError}
          onRetry={loadPatients}
          onAddPatient={openPatientForm}
          showCreateForm={showPatientForm}
          onCancelCreate={closePatientForm}
          onCreatePatient={handleCreatePatient}
          onEditPatient={handleUpdatePatient}
          onSetPatientActive={handleSetPatientActive}
          savingPatient={savingPatient}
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

      Settings: <SettingsPage />,

      NotFound: <NotFound onNavigate={navigate} />,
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
      userEmail={user.email}
      onSignOut={onSignOut}
    >
      {views}
    </AppLayout>
  );
}

export default App;
