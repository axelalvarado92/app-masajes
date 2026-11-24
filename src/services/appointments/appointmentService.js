import { supabase } from "../supabase/client.js";

function mapAppointment(appointment) {
  return {
    id: appointment.id,
    personId: appointment.person_id,
    appointmentDate: appointment.appointment_date,
    durationMinutes: appointment.duration_minutes,
    status: appointment.status,
    notes: appointment.notes ?? "",
    createdAt: appointment.created_at,
    updatedAt: appointment.updated_at,
  };
}

export async function getAppointments() {
  const { data, error } = await supabase
    .from("appointments")
    .select("*")
    .order("appointment_date", { ascending: true });

  if (error) throw error;

  return data.map(mapAppointment);
}

export async function createAppointment(appointmentData) {
  const { data, error } = await supabase
    .from("appointments")
    .insert({
      person_id: appointmentData.personId,
      appointment_date: appointmentData.appointmentDate,
      duration_minutes: appointmentData.durationMinutes,
      status: "confirmed",
      notes: appointmentData.notes || null,
    })
    .select()
    .single();

  if (error) throw error;

  return mapAppointment(data);
}

export async function updateAppointment(appointmentId, appointmentData) {
  const { error } = await supabase
    .from("appointments")
    .update({
      duration_minutes: appointmentData.durationMinutes,
      notes: appointmentData.notes || null,
    })
    .eq("id", appointmentId);

  if (error) throw error;
}

export async function rescheduleAppointment(
  appointmentId,
  newAppointmentDate
) {
  const { error } = await supabase.rpc("reschedule_appointment", {
    p_appointment_id: appointmentId,
    p_new_appointment_date: newAppointmentDate,
  });

  if (error) throw error;
}

export async function completeAppointment(appointmentId) {
  const { data, error } = await supabase.rpc("complete_appointment", {
    p_appointment_id: appointmentId,
  });

  if (error) throw error;

  return data;
}

export async function changeAppointmentStatus(appointmentId, status) {
  if (!["confirmed", "cancelled", "no_show"].includes(status)) {
    throw new Error("Estado de turno no válido.");
  }

  let query = supabase
    .from("appointments")
    .update({ status })
    .eq("id", appointmentId);

  if (status === "confirmed") {
    query = query.in("status", ["cancelled", "no_show"]);
  } else {
    query = query.eq("status", "confirmed");
  }

  const { data, error } = await query
    .select("id, status")
    .single();

  if (error) throw error;

  return {
    id: data.id,
    status: data.status,
  };
}