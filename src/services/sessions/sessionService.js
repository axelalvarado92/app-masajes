import { supabase } from "../supabase/client.js";

function mapSession(session, associations) {
  return {
    id: session.id,
    patientId: session.patient_id,
    appointmentId: session.appointment_id,
    eventId: session.event_id,
    sessionDate: session.session_date,
    durationMinutes: session.duration_minutes,
    notes: session.notes ?? "",
    treatmentIds: associations.treatmentIds,
    bodyAreaIds: associations.bodyAreaIds,
    careProcessIds: associations.careProcessIds,
    createdAt: session.created_at,
    updatedAt: session.updated_at,
  };
}

export async function getSessions() {
  const [
    sessionsResult,
    treatmentsResult,
    bodyAreasResult,
    careProcessesResult,
  ] = await Promise.all([
    supabase
      .from("sessions")
      .select("*")
      .order("session_date", { ascending: false }),

    supabase
      .from("session_treatments")
      .select("session_id, treatment_id"),

    supabase
      .from("session_body_areas")
      .select("session_id, body_area_id"),

    supabase
      .from("session_care_processes")
      .select("session_id, care_process_id"),
  ]);

  if (sessionsResult.error) throw sessionsResult.error;
  if (treatmentsResult.error) throw treatmentsResult.error;
  if (bodyAreasResult.error) throw bodyAreasResult.error;
  if (careProcessesResult.error) throw careProcessesResult.error;

  const associationsBySession = new Map();

  function getAssociations(sessionId) {
    if (!associationsBySession.has(sessionId)) {
      associationsBySession.set(sessionId, {
        treatmentIds: [],
        bodyAreaIds: [],
        careProcessIds: [],
      });
    }

    return associationsBySession.get(sessionId);
  }

  treatmentsResult.data.forEach((association) => {
    getAssociations(association.session_id).treatmentIds.push(
      association.treatment_id
    );
  });

  bodyAreasResult.data.forEach((association) => {
    getAssociations(association.session_id).bodyAreaIds.push(
      association.body_area_id
    );
  });

  careProcessesResult.data.forEach((association) => {
    getAssociations(association.session_id).careProcessIds.push(
      association.care_process_id
    );
  });

  return sessionsResult.data.map((session) =>
    mapSession(session, getAssociations(session.id))
  );
}

export async function createSession(sessionData) {
  const { data, error } = await supabase.rpc("create_session", {
    p_patient_id: sessionData.patientId,
    p_session_date: sessionData.sessionDate,
    p_duration_minutes: sessionData.durationMinutes,
    p_notes: sessionData.notes?.trim() || null,
    p_treatment_ids: sessionData.treatmentIds ?? [],
    p_body_area_ids: sessionData.bodyAreaIds ?? [],
    p_care_process_ids: sessionData.careProcessIds ?? [],
  });

  if (error) throw error;

  return data;
}

export async function updateSession(sessionId, sessionData) {
  const { data, error } = await supabase.rpc("update_session", {
    p_session_id: sessionId,
    p_session_date: sessionData.sessionDate,
    p_duration_minutes: sessionData.durationMinutes,
    p_notes: sessionData.notes?.trim() || null,
    p_treatment_ids: sessionData.treatmentIds ?? [],
    p_body_area_ids: sessionData.bodyAreaIds ?? [],
    p_care_process_ids: sessionData.careProcessIds ?? [],
  });

  if (error) throw error;

  return data;
}
