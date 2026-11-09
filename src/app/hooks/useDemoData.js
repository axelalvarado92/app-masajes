
import { useState } from "react";

// Generates local dates in YYYY-MM-DD.
function getDateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Generates ISO timestamps for demo audit fields.
function getTimestampOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

// Generates date-time values using Argentina's UTC-03:00 offset.
function getDateTimeOffset(days, time = "12:00") {
  return `${getDateOffset(days)}T${time}:00-03:00`;
}

const initialPeople = [
  {
    id: 1,
    firstName: "Camila",
    lastName: "Rojas",
    phone: "221 555-0101",
    email: "camila@example.com",
    marketingConsent: true,
    marketingConsentAt: getTimestampOffset(-90),
    createdAt: getTimestampOffset(-120),
    updatedAt: getTimestampOffset(-90),
  },
  {
    id: 2,
    firstName: "Lucas",
    lastName: "Herrera",
    phone: "221 555-0102",
    email: "lucas@example.com",
    marketingConsent: false,
    marketingConsentAt: null,
    createdAt: getTimestampOffset(-100),
    updatedAt: getTimestampOffset(-100),
  },
  {
    id: 3,
    firstName: "Fernanda",
    lastName: "López",
    phone: "221 555-0103",
    email: "fernanda@example.com",
    marketingConsent: true,
    marketingConsentAt: getTimestampOffset(-60),
    createdAt: getTimestampOffset(-80),
    updatedAt: getTimestampOffset(-60),
  },
  {
    id: 4,
    firstName: "Martín",
    lastName: "Torres",
    phone: "221 555-0104",
    email: "",
    marketingConsent: false,
    marketingConsentAt: null,
    createdAt: getTimestampOffset(-50),
    updatedAt: getTimestampOffset(-50),
  },
  {
    id: 5,
    firstName: "Sofía",
    lastName: "Martínez",
    phone: "221 555-0105",
    email: "sofia@example.com",
    marketingConsent: true,
    marketingConsentAt: getTimestampOffset(-30),
    createdAt: getTimestampOffset(-40),
    updatedAt: getTimestampOffset(-30),
  },
  {
    id: 6,
    firstName: "Julián",
    lastName: "Pérez",
    phone: "221 555-0106",
    email: "",
    marketingConsent: false,
    marketingConsentAt: null,
    createdAt: getTimestampOffset(-10),
    updatedAt: getTimestampOffset(-10),
  },
];

const initialEventContacts = [
  {
    id: 1,
    eventId: 1,
    personId: 2,
    notes: "Contacto realizado durante la feria.",
    createdAt: getTimestampOffset(-100),
  },
  {
    id: 2,
    eventId: 2,
    personId: 3,
    notes: "Consulta sobre servicios de masajes.",
    createdAt: getTimestampOffset(-80),
  },
  {
    id: 3,
    eventId: 3,
    personId: 4,
    notes: "Interés en futuras sesiones.",
    createdAt: getTimestampOffset(-50),
  },
  {
    id: 4,
    eventId: 3,
    personId: 6,
    notes: "Nuevo contacto en la jornada.",
    createdAt: getTimestampOffset(-50),
  },
];

const initialPatients = [
  {
    id: 101,
    personId: 1,
    birthDate: "1992-04-15",
    administrativeNotes: "",
    isActive: true,
    acquisitionSource: "referral",
    sourceEventContactId: null,
    acquisitionSourceDetail: "Recomendación personal",
    createdAt: getTimestampOffset(-100),
    updatedAt: getTimestampOffset(-100),
  },
  {
    id: 102,
    personId: 2,
    birthDate: "1988-09-22",
    administrativeNotes: "",
    isActive: true,
    acquisitionSource: "event",
    sourceEventContactId: 1,
    acquisitionSourceDetail: "",
    createdAt: getTimestampOffset(-90),
    updatedAt: getTimestampOffset(-90),
  },
  {
    id: 103,
    personId: 3,
    birthDate: "1995-01-08",
    administrativeNotes: "",
    isActive: true,
    acquisitionSource: "event",
    sourceEventContactId: 2,
    acquisitionSourceDetail: "",
    createdAt: getTimestampOffset(-75),
    updatedAt: getTimestampOffset(-75),
  },
  {
    id: 104,
    personId: 4,
    birthDate: null,
    administrativeNotes: "",
    isActive: true,
    acquisitionSource: "event",
    sourceEventContactId: 3,
    acquisitionSourceDetail: "",
    createdAt: getTimestampOffset(-45),
    updatedAt: getTimestampOffset(-45),
  },
  {
    id: 105,
    personId: 5,
    birthDate: "1990-06-30",
    administrativeNotes: "",
    isActive: true,
    acquisitionSource: "social_media",
    sourceEventContactId: null,
    acquisitionSourceDetail: "Instagram",
    createdAt: getTimestampOffset(-35),
    updatedAt: getTimestampOffset(-35),
  },
];

const initialAppointments = [
  {
    id: 1,
    personId: 1,
    appointmentDate: getDateTimeOffset(0, "10:30"),
    durationMinutes: 60,
    status: "confirmed",
    notes: "",
    createdAt: getTimestampOffset(-7),
    updatedAt: getTimestampOffset(-7),
  },
  {
    id: 2,
    personId: 2,
    appointmentDate: getDateTimeOffset(0, "12:00"),
    durationMinutes: 60,
    status: "confirmed",
    notes: "",
    createdAt: getTimestampOffset(-5),
    updatedAt: getTimestampOffset(-5),
  },
  {
    id: 3,
    personId: 3,
    appointmentDate: getDateTimeOffset(0, "14:30"),
    durationMinutes: 90,
    status: "confirmed",
    notes: "",
    createdAt: getTimestampOffset(-3),
    updatedAt: getTimestampOffset(-3),
  },
  {
    id: 4,
    personId: 4,
    appointmentDate: getDateTimeOffset(1, "09:00"),
    durationMinutes: 60,
    status: "confirmed",
    notes: "",
    createdAt: getTimestampOffset(-2),
    updatedAt: getTimestampOffset(-2),
  },
  {
    id: 5,
    personId: 5,
    appointmentDate: getDateTimeOffset(1, "11:00"),
    durationMinutes: 60,
    status: "confirmed",
    notes: "",
    createdAt: getTimestampOffset(-1),
    updatedAt: getTimestampOffset(-1),
  },
  {
    id: 6,
    personId: 6,
    appointmentDate: getDateTimeOffset(2, "16:00"),
    durationMinutes: 60,
    status: "confirmed",
    notes: "",
    createdAt: getTimestampOffset(0),
    updatedAt: getTimestampOffset(0),
  },
];

const initialSessions = [
  { id: 1, patientId: 101, appointmentId: null, eventId: null, sessionDate: getDateTimeOffset(-35), durationMinutes: 60, notes: "", createdAt: getTimestampOffset(-35), updatedAt: getTimestampOffset(-35) },
  { id: 2, patientId: 101, appointmentId: null, eventId: null, sessionDate: getDateTimeOffset(-28), durationMinutes: 60, notes: "", createdAt: getTimestampOffset(-28), updatedAt: getTimestampOffset(-28) },
  { id: 3, patientId: 101, appointmentId: null, eventId: null, sessionDate: getDateTimeOffset(-21), durationMinutes: 60, notes: "", createdAt: getTimestampOffset(-21), updatedAt: getTimestampOffset(-21) },
  { id: 4, patientId: 101, appointmentId: null, eventId: null, sessionDate: getDateTimeOffset(-14), durationMinutes: 60, notes: "", createdAt: getTimestampOffset(-14), updatedAt: getTimestampOffset(-14) },
  { id: 5, patientId: 102, appointmentId: null, eventId: null, sessionDate: getDateTimeOffset(-20), durationMinutes: 60, notes: "", createdAt: getTimestampOffset(-20), updatedAt: getTimestampOffset(-20) },
  { id: 6, patientId: 102, appointmentId: null, eventId: null, sessionDate: getDateTimeOffset(-10), durationMinutes: 60, notes: "", createdAt: getTimestampOffset(-10), updatedAt: getTimestampOffset(-10) },
  { id: 7, patientId: 103, appointmentId: null, eventId: null, sessionDate: getDateTimeOffset(-7), durationMinutes: 90, notes: "", createdAt: getTimestampOffset(-7), updatedAt: getTimestampOffset(-7) },
  { id: 8, patientId: 103, appointmentId: null, eventId: null, sessionDate: getDateTimeOffset(-3), durationMinutes: 90, notes: "", createdAt: getTimestampOffset(-3), updatedAt: getTimestampOffset(-3) },
  { id: 9, patientId: 104, appointmentId: null, eventId: null, sessionDate: getDateTimeOffset(-45), durationMinutes: 60, notes: "", createdAt: getTimestampOffset(-45), updatedAt: getTimestampOffset(-45) },
  { id: 10, patientId: 105, appointmentId: null, eventId: null, sessionDate: getDateTimeOffset(-5), durationMinutes: 60, notes: "", createdAt: getTimestampOffset(-5), updatedAt: getTimestampOffset(-5) },
];

const initialCareProcesses = [
  {
    id: 1,
    patientId: 101,
    name: "Tratamiento de tensión cervical",
    description: "Seguimiento de molestias en la zona cervical.",
    startDate: getDateOffset(-35),
    endDate: null,
    status: "in_progress",
    notes: "",
    createdAt: getTimestampOffset(-35),
    updatedAt: getTimestampOffset(-35),
  },
  {
    id: 2,
    patientId: 102,
    name: "Recuperación muscular",
    description: "Proceso de recuperación y movilidad.",
    startDate: getDateOffset(-60),
    endDate: null,
    status: "paused",
    notes: "",
    createdAt: getTimestampOffset(-60),
    updatedAt: getTimestampOffset(-10),
  },
  {
    id: 3,
    patientId: 103,
    name: "Bienestar y relajación",
    description: "Ciclo de sesiones de relajación.",
    startDate: getDateOffset(-50),
    endDate: getDateOffset(-20),
    status: "completed",
    notes: "",
    createdAt: getTimestampOffset(-50),
    updatedAt: getTimestampOffset(-20),
  },
  {
    id: 4,
    patientId: 105,
    name: "Plan de bienestar",
    description: "Proceso cancelado por decisión del paciente.",
    startDate: getDateOffset(-25),
    endDate: getDateOffset(-15),
    status: "cancelled",
    notes: "",
    createdAt: getTimestampOffset(-25),
    updatedAt: getTimestampOffset(-15),
  },
];

const initialEvents = [
  {
    id: 1,
    name: "Feria de Bienestar",
    description: "Jornada de promoción de bienestar y masajes.",
    eventDate: getDateOffset(-100),
    startTime: "09:00",
    endTime: "17:00",
    location: "Centro Cultural",
    notes: "",
    status: "completed",
    createdAt: getTimestampOffset(-110),
    updatedAt: getTimestampOffset(-100),
  },
  {
    id: 2,
    name: "Jornada de Masajes",
    description: "Encuentro de masajes y bienestar.",
    eventDate: getDateOffset(-80),
    startTime: "10:00",
    endTime: "16:00",
    location: "Espacio Holístico",
    notes: "",
    status: "completed",
    createdAt: getTimestampOffset(-85),
    updatedAt: getTimestampOffset(-80),
  },
  {
    id: 3,
    name: "Encuentro Salud y Equilibrio",
    description: "Actividad de promoción de salud y relajación.",
    eventDate: getDateOffset(-50),
    startTime: "09:00",
    endTime: "18:00",
    location: "Club de Campo",
    notes: "",
    status: "completed",
    createdAt: getTimestampOffset(-55),
    updatedAt: getTimestampOffset(-50),
  },
  {
    id: 4,
    name: "Feria de Bienestar",
    description: "Jornada de promoción de bienestar y masajes.",
    eventDate: getDateOffset(7),
    startTime: "09:00",
    endTime: "17:00",
    location: "Centro Cultural",
    notes: "",
    status: "planned",
    createdAt: getTimestampOffset(-10),
    updatedAt: getTimestampOffset(-10),
  },
  {
    id: 5,
    name: "Jornada de Masajes",
    description: "Encuentro de masajes y bienestar.",
    eventDate: getDateOffset(14),
    startTime: "10:00",
    endTime: "16:00",
    location: "Espacio Holístico",
    notes: "",
    status: "planned",
    createdAt: getTimestampOffset(-5),
    updatedAt: getTimestampOffset(-5),
  },
  {
    id: 6,
    name: "Encuentro Salud y Equilibrio",
    description: "Actividad de promoción de salud y relajación.",
    eventDate: getDateOffset(21),
    startTime: "09:00",
    endTime: "18:00",
    location: "Club de Campo",
    notes: "",
    status: "planned",
    createdAt: getTimestampOffset(-2),
    updatedAt: getTimestampOffset(-2),
  },
];

export default function useDemoData(setNotice) {
  const [people, setPeople] = useState(initialPeople);
  const [patients, setPatients] = useState(initialPatients);
  const [appointments] = useState(initialAppointments);
  const [sessions] = useState(initialSessions);
  const [careProcesses] = useState(initialCareProcesses);
  const [events, setEvents] = useState(initialEvents);
  const [eventContacts] = useState(initialEventContacts);

  function addDemoPatient() {
    const name = window.prompt("Nombre completo del paciente:");
    if (!name?.trim()) return;

    const nameParts = name.trim().split(/\s+/);
    const firstName = nameParts.shift();
    const lastName = nameParts.join(" ");
    const timestamp = Date.now();
    const personId = timestamp;
    const patientId = timestamp + 1;
    const now = new Date().toISOString();

    const newPerson = {
      id: personId,
      firstName,
      lastName,
      phone: "",
      email: "",
      marketingConsent: false,
      marketingConsentAt: null,
      createdAt: now,
      updatedAt: now,
    };

    const newPatient = {
      id: patientId,
      personId,
      birthDate: null,
      administrativeNotes: "",
      isActive: true,
      acquisitionSource: "unknown",
      sourceEventContactId: null,
      acquisitionSourceDetail: "",
      createdAt: now,
      updatedAt: now,
    };

    setPeople((current) => [newPerson, ...current]);
    setPatients((current) => [newPatient, ...current]);
    setNotice(`Paciente ${name.trim()} agregado a los datos de prueba.`);
  }

  function addDemoEvent() {
    const name = window.prompt("Nombre del evento:");
    if (!name?.trim()) return;

    const now = new Date().toISOString();

    setEvents((current) => [
      {
        id: Date.now(),
        name: name.trim(),
        description: null,
        eventDate: getDateOffset(0),
        startTime: null,
        endTime: null,
        location: null,
        notes: null,
        status: "planned",
        createdAt: now,
        updatedAt: now,
      },
      ...current,
    ]);

    setNotice(`Evento ${name.trim()} agregado a los datos de prueba.`);
  }

  return {
    people,
    patients,
    appointments,
    sessions,
    careProcesses,
    events,
    eventContacts,
    addDemoPatient,
    addDemoEvent,
  };
}
