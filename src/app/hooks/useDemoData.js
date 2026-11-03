import { useState } from "react";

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

export default function useDemoData(setNotice) {
  const [clients, setClients] = useState(initialClients);
  const [events, setEvents] = useState(initialEvents);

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

  return { clients, events, addDemoClient, addDemoEvent };
}
