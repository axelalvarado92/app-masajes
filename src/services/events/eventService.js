import { supabase } from "../supabase/client.js";

const VALID_STATUSES = ["planned", "completed", "cancelled"];

function mapEvent(event) {
  return {
    id: event.id,
    name: event.name,
    description: event.description ?? "",
    eventDate: event.event_date,
    startTime: event.start_time?.slice(0, 5) ?? "",
    endTime: event.end_time?.slice(0, 5) ?? "",
    location: event.location ?? "",
    notes: event.notes ?? "",
    status: event.status,
    createdAt: event.created_at,
    updatedAt: event.updated_at,
  };
}

function mapEventContact(contact) {
  return {
    id: contact.id,
    eventId: contact.event_id,
    personId: contact.person_id,
    notes: contact.notes ?? "",
    createdAt: contact.created_at,
  };
}

function validateEventData(eventData) {
  if (!eventData.name?.trim()) {
    throw new Error("El nombre del evento es obligatorio.");
  }

  if (!eventData.eventDate) {
    throw new Error("La fecha del evento es obligatoria.");
  }

  if (
    eventData.startTime &&
    eventData.endTime &&
    eventData.endTime <= eventData.startTime
  ) {
    throw new Error("La hora de finalización debe ser posterior a la de inicio.");
  }

  if (!VALID_STATUSES.includes(eventData.status)) {
    throw new Error("El estado del evento no es válido.");
  }
}

function toEventPayload(eventData) {
  validateEventData(eventData);

  return {
    name: eventData.name.trim(),
    description: eventData.description?.trim() || null,
    event_date: eventData.eventDate,
    start_time: eventData.startTime || null,
    end_time: eventData.endTime || null,
    location: eventData.location?.trim() || null,
    notes: eventData.notes?.trim() || null,
    status: eventData.status,
  };
}

export async function getEvents() {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("event_date", { ascending: true })
    .order("start_time", { ascending: true });

  if (error) throw error;

  return data.map(mapEvent);
}

export async function getEventContacts() {
  const { data, error } = await supabase
    .from("event_contacts")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw error;

  return data.map(mapEventContact);
}

export async function createEvent(eventData) {
  const { data, error } = await supabase
    .from("events")
    .insert({
      ...toEventPayload(eventData),
      status: "planned",
    })
    .select("*")
    .single();

  if (error) throw error;

  return mapEvent(data);
}

export async function updateEvent(eventId, eventData) {
  const { data, error } = await supabase
    .from("events")
    .update({
      ...toEventPayload(eventData),
      updated_at: new Date().toISOString(),
    })
    .eq("id", eventId)
    .select("*")
    .single();

  if (error) throw error;

  return mapEvent(data);
}

export async function changeEventStatus(eventId, status) {
  if (!VALID_STATUSES.includes(status)) {
    throw new Error("El estado del evento no es válido.");
  }

  const { data, error } = await supabase
    .from("events")
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", eventId)
    .select("*")
    .single();

  if (error) throw error;

  return mapEvent(data);
}

export async function createEventContact(contactData) {
  if (!contactData.eventId || !contactData.personId) {
    throw new Error("Seleccioná una persona para vincular al evento.");
  }

  const { data, error } = await supabase
    .from("event_contacts")
    .insert({
      event_id: contactData.eventId,
      person_id: contactData.personId,
      notes: contactData.notes?.trim() || null,
    })
    .select("*")
    .single();

  if (error) throw error;

  return mapEventContact(data);
}

export async function updateEventContact(contactId, notes) {
  const { data, error } = await supabase
    .from("event_contacts")
    .update({
      notes: notes?.trim() || null,
    })
    .eq("id", contactId)
    .select("*")
    .single();

  if (error) throw error;

  return mapEventContact(data);
}

export async function deleteEventContact(contactId) {
  const { error } = await supabase
    .from("event_contacts")
    .delete()
    .eq("id", contactId);

  if (error) throw error;
}
