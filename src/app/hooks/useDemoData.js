
import { useState } from "react";

// Genera fechas relativas al día actual en formato YYYY-MM-DD.
function getDateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Personas: información personal y de contacto.
const initialPeople = [
  { id: 1, firstName: "Camila", lastName: "Rojas", phone: "221 555-0101", email: "camila@example.com", marketingConsent: true },
  { id: 2, firstName: "Lucas", lastName: "Herrera", phone: "221 555-0102", email: "lucas@example.com", marketingConsent: false },
  { id: 3, firstName: "Fernanda", lastName: "López", phone: "221 555-0103", email: "fernanda@example.com", marketingConsent: true },
  { id: 4, firstName: "Martín", lastName: "Torres", phone: "221 555-0104", email: "", marketingConsent: false },
  { id: 5, firstName: "Sofía", lastName: "Martínez", phone: "221 555-0105", email: "sofia@example.com", marketingConsent: true },
  { id: 6, firstName: "Julián", lastName: "Pérez", phone: "221 555-0106", email: "", marketingConsent: false },
];

// Pacientes: fichas vinculadas a personas.
const initialPatients = [
  { id: 1, personId: 1, isActive: true },
  { id: 2, personId: 2, isActive: true },
  { id: 3, personId: 3, isActive: true },
  { id: 4, personId: 4, isActive: true },
  { id: 5, personId: 5, isActive: true },
];

// Turnos: reservas de atención, independientemente de que ya se hayan realizado.
const initialAppointments = [
  { id: 1, personId: 1, date: getDateOffset(0), time: "10:30", durationMinutes: 60, status: "confirmed", notes: "" },
  { id: 2, personId: 2, date: getDateOffset(0), time: "12:00", durationMinutes: 60, status: "confirmed", notes: "" },
  { id: 3, personId: 3, date: getDateOffset(0), time: "14:30", durationMinutes: 90, status: "confirmed", notes: "" },
  { id: 4, personId: 4, date: getDateOffset(1), time: "09:00", durationMinutes: 60, status: "confirmed", notes: "" },
  { id: 5, personId: 5, date: getDateOffset(1), time: "11:00", durationMinutes: 60, status: "confirmed", notes: "" },
  { id: 6, personId: 6, date: getDateOffset(2), time: "16:00", durationMinutes: 60, status: "confirmed", notes: "" },
];

// Sesiones: atenciones que efectivamente se realizaron.
const initialSessions = [
  { id: 1, patientId: 1, appointmentId: null, date: getDateOffset(-35), durationMinutes: 60, notes: "" },
  { id: 2, patientId: 1, appointmentId: null, date: getDateOffset(-28), durationMinutes: 60, notes: "" },
  { id: 3, patientId: 1, appointmentId: null, date: getDateOffset(-21), durationMinutes: 60, notes: "" },
  { id: 4, patientId: 1, appointmentId: null, date: getDateOffset(-14), durationMinutes: 60, notes: "" },
  { id: 5, patientId: 2, appointmentId: null, date: getDateOffset(-20), durationMinutes: 60, notes: "" },
  { id: 6, patientId: 2, appointmentId: null, date: getDateOffset(-10), durationMinutes: 60, notes: "" },
  { id: 7, patientId: 3, appointmentId: null, date: getDateOffset(-7), durationMinutes: 90, notes: "" },
  { id: 8, patientId: 3, appointmentId: null, date: getDateOffset(-3), durationMinutes: 90, notes: "" },
  { id: 9, patientId: 4, appointmentId: null, date: getDateOffset(-45), durationMinutes: 60, notes: "" },
  { id: 10, patientId: 5, appointmentId: null, date: getDateOffset(-5), durationMinutes: 60, notes: "" },
];

// Eventos: jornadas y actividades organizadas.
const initialEvents = [
  { id: 1, name: "Feria de Bienestar", date: getDateOffset(7), time: "09:00 – 17:00", place: "Centro Cultural", status: "planned" },
  { id: 2, name: "Jornada de Masajes", date: getDateOffset(14), time: "10:00 – 16:00", place: "Espacio Holístico", status: "planned" },
  { id: 3, name: "Encuentro Salud y Equilibrio", date: getDateOffset(21), time: "09:00 – 18:00", place: "Club de Campo", status: "planned" },
];

// Contactos: personas que dejaron sus datos durante un evento.
const initialEventContacts = [
  { id: 1, eventId: 1, personId: 2, createdAt: getDateOffset(-2) },
  { id: 2, eventId: 1, personId: 3, createdAt: getDateOffset(-2) },
  { id: 3, eventId: 2, personId: 4, createdAt: getDateOffset(-1) },
  { id: 4, eventId: 3, personId: 6, createdAt: getDateOffset(0) },
];

export default function useDemoData(setNotice) {
  const [people, setPeople] = useState(initialPeople);
  const [patients, setPatients] = useState(initialPatients);
  const [appointments] = useState(initialAppointments);
  const [sessions] = useState(initialSessions);
  const [events, setEvents] = useState(initialEvents);
  const [eventContacts] = useState(initialEventContacts);

  function addDemoPatient() {
    const name = window.prompt("Nombre completo del paciente:");
    if (!name?.trim()) return;

    const nameParts = name.trim().split(/\s+/);
    const firstName = nameParts.shift();
    const lastName = nameParts.join(" ");
    const personId = Date.now();

    const newPerson = {
      id: personId,
      firstName,
      lastName,
      phone: "",
      email: "",
      marketingConsent: false,
    };

    const newPatient = {
      id: personId,
      personId,
      isActive: true,
    };

    setPeople((current) => [newPerson, ...current]);
    setPatients((current) => [newPatient, ...current]);

    setNotice(`Paciente ${name.trim()} agregado a los datos de prueba.`);
  }

  function addDemoEvent() {
    const name = window.prompt("Nombre del evento:");
    if (!name?.trim()) return;

    setEvents((current) => [
      {
        id: Date.now(),
        name: name.trim(),
        date: getDateOffset(0),
        time: "Horario pendiente",
        place: "Lugar pendiente",
        status: "planned",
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
    events,
    eventContacts,
    addDemoPatient,
    addDemoEvent,
  };
}
