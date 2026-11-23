import { supabase } from "../supabase/client.js";

function mapCareProcess(process) {
  return {
    id: process.id,
    patientId: process.patient_id,
    name: process.name,
    description: process.description ?? "",
    startDate: process.start_date,
    endDate: process.end_date,
    status: process.status,
    notes: process.notes ?? "",
    createdAt: process.created_at,
    updatedAt: process.updated_at,
  };
}

export async function getCareProcesses() {
  const { data, error } = await supabase
    .from("care_processes")
    .select("*")
    .order("start_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data.map(mapCareProcess);
}

export async function createCareProcess(processData) {
  const { data, error } = await supabase
    .from("care_processes")
    .insert({
      patient_id: processData.patientId,
      name: processData.name.trim(),
      description: processData.description.trim() || null,
      start_date: processData.startDate,
      notes: processData.notes.trim() || null,
    })
    .select("*")
    .single();

  if (error) throw error;

  return mapCareProcess(data);
}

export async function updateCareProcess(processId, processData) {
  const { data, error } = await supabase
    .from("care_processes")
    .update({
      name: processData.name.trim(),
      description: processData.description.trim() || null,
      start_date: processData.startDate,
      notes: processData.notes.trim() || null,
    })
    .eq("id", processId)
    .select("*")
    .single();

  if (error) throw error;

  return mapCareProcess(data);
}

export async function changeCareProcessStatus(processId, status) {
  const { data, error } = await supabase
    .from("care_processes")
    .update({ status })
    .eq("id", processId)
    .select("*")
    .single();

  if (error) throw error;

  return mapCareProcess(data);
}
