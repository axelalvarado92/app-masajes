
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

import CareProcesses from "../features/care-processes/pages/CareProcesses.jsx";
import Sessions from "../features/sessions/pages/Sessions.jsx";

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
  getCareProcesses,
  createCareProcess,
  updateCareProcess,
  changeCareProcessStatus,
} from "../services/careProcesses/careProcessService.js";

import {
  getSessions,
  createSession,
  updateSession,
} from "../services/sessions/sessionService.js";

import {
  getAppointments,
  createAppointment,
  updateAppointment,
  rescheduleAppointment,
  completeAppointment,
  changeAppointmentStatus,
} from "../services/appointments/appointmentService.js";

import {
  getEvents,
  getEventContacts,
  createEvent,
  updateEvent,
  changeEventStatus,
  createEventContact,
  updateEventContact,
  deleteEventContact,
} from "../services/events/eventService.js";

import { createPerson } from "../services/people/peopleService.js";

import { getCatalogItems } from "../services/catalogs/catalogService.js";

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
  const [careProcesses, setCareProcesses] = useState([]);
  const [careProcessesLoading, setCareProcessesLoading] = useState(true);
  const [careProcessesError, setCareProcessesError] = useState("");
  const [showCreateProcessForm, setShowCreateProcessForm] = useState(false);
  const [savingCareProcess, setSavingCareProcess] = useState(false);
  const [sessionRecords, setSessionRecords] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [sessionsError, setSessionsError] = useState("");
  const [appointmentRecords, setAppointmentRecords] = useState([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);
  const [appointmentsError, setAppointmentsError] = useState("");
  const [savingAppointment, setSavingAppointment] = useState(false);
  const [savingPerson, setSavingPerson] = useState(false);

  const [treatments, setTreatments] = useState([]);
  const [bodyAreas, setBodyAreas] = useState([]);

  const [savingSession, setSavingSession] = useState(false);
  const [eventRecords, setEventRecords] = useState([]);
  const [eventCreateRequest, setEventCreateRequest] = useState(0);
  const [eventContactRecords, setEventContactRecords] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState("");
  const [savingEvent, setSavingEvent] = useState(false);

  const {
    sessions,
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

  const loadCareProcesses = useCallback(async () => {
    setCareProcessesLoading(true);
    setCareProcessesError("");
  
    try {
      const data = await getCareProcesses();
      setCareProcesses(data);
      return true;
    } catch (error) {
      console.error("Error al cargar procesos:", error);
      setCareProcessesError(
        "No se pudieron cargar los procesos desde Supabase."
      );
      return false;
    } finally {
      setCareProcessesLoading(false);
    }
  }, []);

  const loadSessionData = useCallback(async () => {
    setSessionsLoading(true);
    setSessionsError("");

    try {
      const [sessionsData, treatmentsData, bodyAreasData] =
        await Promise.all([
          getSessions(),
          getCatalogItems("treatments"),
          getCatalogItems("bodyAreas"),
        ]);

      setSessionRecords(sessionsData);
      setTreatments(treatmentsData);
      setBodyAreas(bodyAreasData);

      return true;
    } catch (error) {
      console.error("Error al cargar sesiones:", error);

      setSessionsError(
        "No se pudieron cargar las sesiones desde Supabase."
      );

      return false;
    } finally {
      setSessionsLoading(false);
    }
  }, []);

  const loadAppointments = useCallback(async () => {
    setAppointmentsLoading(true);
    setAppointmentsError("");
  
    try {
      const data = await getAppointments();
      setAppointmentRecords(data);
  
      return true;
    } catch (error) {
      console.error("Error al cargar turnos:", error);
  
      setAppointmentsError(
        "No se pudieron cargar los turnos desde Supabase."
      );
  
      return false;
    } finally {
      setAppointmentsLoading(false);
    }
  }, []);

  const loadEvents = useCallback(async () => {
    setEventsLoading(true);
    setEventsError("");
  
    try {
      const [eventsData, contactsData] = await Promise.all([
        getEvents(),
        getEventContacts(),
      ]);
  
      setEventRecords(eventsData);
      setEventContactRecords(contactsData);
  
      return true;
    } catch (error) {
      console.error("Error al cargar eventos:", error);
  
      setEventsError(
        "No se pudieron cargar los eventos desde Supabase."
      );
  
      return false;
    } finally {
      setEventsLoading(false);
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

  useEffect(() => {
    let active = true;
  
    async function initializeCareProcesses() {
      try {
        const data = await getCareProcesses();
  
        if (!active) return;
  
        setCareProcesses(data);
      } catch (error) {
        if (!active) return;
  
        console.error("Error al cargar procesos:", error);
        setCareProcessesError(
          "No se pudieron cargar los procesos desde Supabase."
        );
      } finally {
        if (active) {
          setCareProcessesLoading(false);
        }
      }
    }
  
    initializeCareProcesses();
  
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function initializeSessions() {
      if (!active) return;

      await loadSessionData();
    }

    initializeSessions();

    return () => {
      active = false;
    };
  }, [loadSessionData]);

  useEffect(() => {
    let active = true;
  
    async function initializeAppointments() {
      try {
        const data = await getAppointments();
  
        if (!active) return;
  
        setAppointmentRecords(data);
      } catch (error) {
        if (!active) return;
  
        console.error("Error al cargar turnos:", error);
  
        setAppointmentsError(
          "No se pudieron cargar los turnos desde Supabase."
        );
      } finally {
        if (active) {
          setAppointmentsLoading(false);
        }
      }
    }
  
    initializeAppointments();
  
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function initializeEvents() {
      if (!active) return;
      await loadEvents();
    }
  
    initializeEvents();
  
    return () => {
      active = false;
    };
   }, [loadEvents]);

  function navigate(page) {
    const path = routePaths[page];

    if (path) {
      routerNavigate(path);
    }

    setMobileMenuOpen(false);
    setNotice("");
  }

  function openNewEventForm() {
    setEventCreateRequest((current) => current + 1);
    navigate("Eventos");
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

  function openCareProcessForm() {
    if (patientRecords.length === 0) {
      setNotice("Primero necesitás registrar al menos un paciente.");
      navigate("Pacientes");
      return;
    }
  
    navigate("Procesos");
    setShowCreateProcessForm(true);
  }
  
  function closeCareProcessForm() {
    if (savingCareProcess) return;
  
    setShowCreateProcessForm(false);
  }
  
  async function handleCreateCareProcess(processData) {
    setSavingCareProcess(true);
  
    try {
      await createCareProcess(processData);
      setShowCreateProcessForm(false);
  
      const refreshed = await loadCareProcesses();
  
      setNotice(
        refreshed
          ? "Proceso creado correctamente."
          : "El proceso se creó, pero no se pudo actualizar el listado. Intentá recargarlo."
      );
    } finally {
      setSavingCareProcess(false);
    }
  }
  
  async function handleUpdateCareProcess(processId, processData) {
    setSavingCareProcess(true);
  
    try {
      await updateCareProcess(processId, processData);
  
      const refreshed = await loadCareProcesses();
  
      if (!refreshed) {
        throw new Error(
          "Los cambios se guardaron, pero no se pudo actualizar el listado."
        );
      }
  
      setNotice("Proceso actualizado correctamente.");
    } finally {
      setSavingCareProcess(false);
    }
  }
  
  async function handleChangeCareProcessStatus(processId, status) {
    setSavingCareProcess(true);
  
    try {
      await changeCareProcessStatus(processId, status);
  
      const refreshed = await loadCareProcesses();
  
      if (!refreshed) {
        throw new Error(
          "El estado se actualizó, pero no se pudo refrescar el proceso."
        );
      }
  
      setNotice("Estado del proceso actualizado correctamente.");
    } finally {
      setSavingCareProcess(false);
    }
  }

  async function handleCreateSession(sessionData) {
    setSavingSession(true);

    try {
      await createSession(sessionData);

      const refreshed = await loadSessionData();

      setNotice(
        refreshed
          ? "Sesión registrada correctamente."
          : "La sesión fue registrada, pero no se pudo actualizar el listado. Intentá recargarlo."
      );
    } finally {
      setSavingSession(false);
    }
  }

  async function handleUpdateSession(sessionId, sessionData) {
    setSavingSession(true);

    try {
      await updateSession(sessionId, sessionData);

      const refreshed = await loadSessionData();

      if (!refreshed) {
        throw new Error(
          "Los cambios se guardaron, pero no se pudo actualizar el listado."
        );
      }

      setNotice("Sesión actualizada correctamente.");
    } finally {
      setSavingSession(false);
    }
  }

  async function handleCreatePerson(personData) {
    setSavingPerson(true);
  
    try {
      const person = await createPerson(personData);
      const refreshed = await loadPatients();
  
      if (!refreshed) {
        throw new Error(
          "La persona se creó, pero no se pudo actualizar el listado."
        );
      }
  
      setNotice("Persona registrada correctamente.");
  
      return person;
    } finally {
      setSavingPerson(false);
    }
  }
  
  async function handleCreateAppointment(appointmentData) {
    setSavingAppointment(true);
  
    try {
      await createAppointment(appointmentData);
  
      const refreshed = await loadAppointments();
  
      if (!refreshed) {
        throw new Error(
          "El turno se creó, pero no se pudo actualizar la agenda."
        );
      }
  
      setNotice("Turno creado correctamente.");
    } finally {
      setSavingAppointment(false);
    }
  }
  
  async function handleUpdateAppointment(appointmentId, appointmentData) {
    setSavingAppointment(true);
  
    try {
      const currentAppointment = appointmentRecords.find(
        (appointment) => appointment.id === appointmentId
      );
  
      if (!currentAppointment) {
        throw new Error("No se encontró el turno que querés actualizar.");
      }
  
      await updateAppointment(appointmentId, appointmentData);
  
      if (
        new Date(currentAppointment.appointmentDate).getTime() !==
        new Date(appointmentData.appointmentDate).getTime()
      ) {
        await rescheduleAppointment(
          appointmentId,
          appointmentData.appointmentDate
        );
      }
  
      const refreshed = await loadAppointments();
  
      if (!refreshed) {
        throw new Error(
          "Los cambios se guardaron, pero no se pudo actualizar la agenda."
        );
      }
  
      setNotice("Turno actualizado correctamente.");
    } finally {
      setSavingAppointment(false);
    }
  }
  
  async function handleChangeAppointmentStatus(appointmentId, status) {
    setSavingAppointment(true);
  
    try {
      if (status === "completed") {
        await completeAppointment(appointmentId);
  
        const [appointmentsRefreshed, patientsRefreshed, sessionsRefreshed] =
          await Promise.all([
            loadAppointments(),
            loadPatients(),
            loadSessionData(),
          ]);
  
        if (
          !appointmentsRefreshed ||
          !patientsRefreshed ||
          !sessionsRefreshed
        ) {
          setNotice(
            "El turno se completó, pero no se pudieron actualizar todos los listados."
          );
          return;
        }
  
        setNotice(
          "Turno completado. Se registraron el paciente y la sesión."
        );
  
        return;
      }
  
      await changeAppointmentStatus(appointmentId, status);
  
      const refreshed = await loadAppointments();
  
      if (!refreshed) {
        throw new Error(
          "El estado se actualizó, pero no se pudo refrescar la agenda."
        );
      }
  
      const messages = {
        confirmed: "Turno confirmado nuevamente.",
        cancelled: "Turno cancelado correctamente.",
        no_show: "Se registró que la persona no asistió.",
      };
  
      setNotice(messages[status]);
    } finally {
      setSavingAppointment(false);
    }
  }

  async function handleCreateEvent(eventData) {
    setSavingEvent(true);
  
    try {
      await createEvent(eventData);
  
      const refreshed = await loadEvents();
  
      if (!refreshed) {
        throw new Error(
          "El evento se creó, pero no se pudo actualizar el listado."
        );
      }
  
      setNotice("Evento creado correctamente.");
    } finally {
      setSavingEvent(false);
    }
  }
  
  async function handleUpdateEvent(eventId, eventData) {
    setSavingEvent(true);
  
    try {
      await updateEvent(eventId, eventData);
  
      const refreshed = await loadEvents();
  
      if (!refreshed) {
        throw new Error(
          "Los cambios se guardaron, pero no se pudo actualizar el listado."
        );
      }
  
      setNotice("Evento actualizado correctamente.");
    } finally {
      setSavingEvent(false);
    }
  }
  
  async function handleChangeEventStatus(eventId, status) {
    setSavingEvent(true);
  
    try {
      await changeEventStatus(eventId, status);
  
      const refreshed = await loadEvents();
  
      if (!refreshed) {
        throw new Error(
          "El estado se actualizó, pero no se pudo refrescar el listado."
        );
      }
  
      setNotice("Estado del evento actualizado correctamente.");
    } finally {
      setSavingEvent(false);
    }
  }
  
  async function handleCreateEventContact(contactData) {
    setSavingEvent(true);
  
    try {
      await createEventContact(contactData);
  
      const refreshed = await loadEvents();
  
      if (!refreshed) {
        throw new Error(
          "El contacto se vinculó, pero no se pudo actualizar el listado."
        );
      }
  
      setNotice("Contacto vinculado correctamente.");
    } finally {
      setSavingEvent(false);
    }
  }
  
  async function handleUpdateEventContact(contactId, notes) {
    setSavingEvent(true);
  
    try {
      await updateEventContact(contactId, notes);
  
      const refreshed = await loadEvents();
  
      if (!refreshed) {
        throw new Error(
          "Las notas se guardaron, pero no se pudo actualizar el listado."
        );
      }
  
      setNotice("Notas del contacto actualizadas.");
    } finally {
      setSavingEvent(false);
    }
  }
  
  async function handleRemoveEventContact(contactId) {
    setSavingEvent(true);
  
    try {
      await deleteEventContact(contactId);
  
      const refreshed = await loadEvents();
  
      if (!refreshed) {
        throw new Error(
          "El contacto se quitó, pero no se pudo actualizar el listado."
        );
      }
  
      setNotice("Contacto quitado del evento.");
    } finally {
      setSavingEvent(false);
    }
  }

  const filteredPatientPeople = patientPeople.filter((person) =>
    `${person.firstName} ${person.lastName ?? ""} ${person.phone ?? ""} ${person.email ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const views = useRoutes(
    createAppRoutes({
      Dashboard: (
        <Dashboard
          people={patientPeople}
          patients={patientRecords}
          patientsLoading={patientsLoading}
          patientsError={patientsError}
          onRetryPatients={loadPatients}
          appointments={appointmentRecords}
          appointmentsLoading={appointmentsLoading}
          appointmentsError={appointmentsError}
          onRetryAppointments={loadAppointments}
          sessions={sessionRecords}
          sessionsLoading={sessionsLoading}
          sessionsError={sessionsError}
          onRetrySessions={loadSessionData}
          events={eventRecords}
          eventContacts={eventContactRecords}
          eventsLoading={eventsLoading}
          eventsError={eventsError}
          onRetryEvents={loadEvents}
          onNavigate={navigate}
          onAddPatient={openPatientForm}
          onOpenNewEvent={openNewEventForm}
        />
      ),

      Agenda: (
        <Agenda
          people={patientPeople}
          appointments={appointmentRecords}
          loading={appointmentsLoading}
          loadError={appointmentsError}
          onRetry={loadAppointments}
          onCreatePerson={handleCreatePerson}
          onCreateAppointment={handleCreateAppointment}
          onUpdateAppointment={handleUpdateAppointment}
          onChangeAppointmentStatus={handleChangeAppointmentStatus}
          savingAppointment={savingAppointment}
          savingPerson={savingPerson}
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

      CareProcesses: (
        <CareProcesses
          processes={careProcesses}
          patients={patientRecords}
          people={patientPeople}
          loading={careProcessesLoading}
          loadError={careProcessesError}
          onRetry={loadCareProcesses}
          showCreateForm={showCreateProcessForm}
          onAddProcess={openCareProcessForm}
          onCancelCreate={closeCareProcessForm}
          onCreateProcess={handleCreateCareProcess}
          onUpdateProcess={handleUpdateCareProcess}
          onChangeStatus={handleChangeCareProcessStatus}
          saving={savingCareProcess}
        />
      ),

      Sessions: (
        <Sessions
          sessions={sessionRecords}
          patients={patientRecords}
          people={patientPeople}
          treatments={treatments}
          bodyAreas={bodyAreas}
          processes={careProcesses}
          loading={sessionsLoading}
          loadError={sessionsError}
          onRetry={loadSessionData}
          onCreateSession={handleCreateSession}
          onUpdateSession={handleUpdateSession}
          saving={savingSession}
        />
      ),

      Events: (
        <Events
          key={eventCreateRequest}
          events={eventRecords}
          eventContacts={eventContactRecords}
          people={patientPeople}
          loading={eventsLoading}
          loadError={eventsError}
          onRetry={loadEvents}
          onCreateEvent={handleCreateEvent}
          onUpdateEvent={handleUpdateEvent}
          onChangeEventStatus={handleChangeEventStatus}
          onCreateEventContact={handleCreateEventContact}
          onUpdateEventContact={handleUpdateEventContact}
          onRemoveEventContact={handleRemoveEventContact}
          saving={savingEvent}
          createFormRequest={eventCreateRequest}
        />
      ),

      Statistics: (
        <Statistics
          patients={patientRecords}
          appointments={appointmentRecords}
          sessions={sessionRecords}
          events={eventRecords}
          eventContacts={eventContactRecords}
          patientsLoading={patientsLoading}
          patientsError={patientsError}
          onRetryPatients={loadPatients}
          appointmentsLoading={appointmentsLoading}
          appointmentsError={appointmentsError}
          sessionsLoading={sessionsLoading}
          sessionsError={sessionsError}
          onRetrySessions={loadSessionData}
          eventsLoading={eventsLoading}
          eventsError={eventsError}
          onRetryEvents={loadEvents}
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
