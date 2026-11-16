
import { supabase } from "../supabase/client.js";

export async function getPatients() {
  const [peopleResult, patientsResult] = await Promise.all([
    supabase
      .from("people")
      .select("*")
      .order("created_at", { ascending: false }),

    supabase
      .from("patients")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  if (peopleResult.error) throw peopleResult.error;
  if (patientsResult.error) throw patientsResult.error;

  const people = peopleResult.data.map((person) => ({
    id: person.id,
    firstName: person.first_name,
    lastName: person.last_name,
    phone: person.phone ?? "",
    email: person.email ?? "",
    marketingConsent: person.marketing_consent,
    marketingConsentAt: person.marketing_consent_at,
    createdAt: person.created_at,
    updatedAt: person.updated_at,
  }));

  const patients = patientsResult.data.map((patient) => ({
    id: patient.id,
    personId: patient.person_id,
    birthDate: patient.birth_date,
    administrativeNotes: patient.administrative_notes ?? "",
    isActive: patient.is_active,
    acquisitionSource: patient.acquisition_source,
    sourceEventContactId: patient.source_event_contact_id,
    acquisitionSourceDetail: patient.acquisition_source_detail ?? "",
    createdAt: patient.created_at,
    updatedAt: patient.updated_at,
  }));

  return { people, patients };
}

export async function createPatient(patientData) {
  const { data, error } = await supabase.rpc("create_patient", {
    p_first_name: patientData.firstName,
    p_last_name: patientData.lastName || null,
    p_phone: patientData.phone || null,
    p_email: patientData.email || null,
    p_birth_date: patientData.birthDate || null,
    p_administrative_notes: patientData.administrativeNotes || null,
    p_acquisition_source: patientData.acquisitionSource,
    p_acquisition_source_detail:
      patientData.acquisitionSourceDetail || null,
    p_marketing_consent: patientData.marketingConsent,
  });

  if (error) throw error;

  return data[0];
}

export async function updatePatient(patientId, patientData) {
  const { error } = await supabase.rpc("update_patient", {
    p_patient_id: patientId,
    p_first_name: patientData.firstName,
    p_last_name: patientData.lastName || null,
    p_phone: patientData.phone || null,
    p_email: patientData.email || null,
    p_birth_date: patientData.birthDate || null,
    p_administrative_notes: patientData.administrativeNotes || null,
    p_marketing_consent: patientData.marketingConsent,
  });

  if (error) throw error;
}

export async function setPatientActive(patientId, isActive) {
  const { data, error } = await supabase
    .from("patients")
    .update({ is_active: isActive })
    .eq("id", patientId)
    .select("id, is_active")
    .single();

  if (error) throw error;

  return {
    id: data.id,
    isActive: data.is_active,
  };
}
