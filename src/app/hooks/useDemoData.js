
import { useState } from "react";

import {
  getDateOffset,
  initialPeople,
  initialPatients,
  initialAppointments,
  initialSessions,
  initialCareProcesses,
  initialEvents,
  initialEventContacts,
} from "../data/demoData";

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
