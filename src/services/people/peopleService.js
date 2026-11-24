import { supabase } from "../supabase/client.js";

export async function createPerson(personData) {
  const { data, error } = await supabase
    .from("people")
    .insert({
      first_name: personData.firstName,
      last_name: personData.lastName || null,
      phone: personData.phone || null,
      email: personData.email || null,
      marketing_consent: false,
    })
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    firstName: data.first_name,
    lastName: data.last_name,
    phone: data.phone ?? "",
    email: data.email ?? "",
    marketingConsent: data.marketing_consent,
    marketingConsentAt: data.marketing_consent_at,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}