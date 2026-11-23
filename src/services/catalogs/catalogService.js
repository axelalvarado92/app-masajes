
import { supabase } from "../supabase/client.js";

const CATALOGS = {
  treatments: {
    table: "treatments",
    classificationField: "category",
  },
  bodyAreas: {
    table: "body_areas",
    classificationField: "area_group",
  },
};

function mapCatalogItem(item, classificationField) {
  return {
    id: item.id,
    name: item.name,
    classification: item[classificationField],
    isActive: item.is_active,
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  };
}

function getCatalogConfig(catalog) {
  const config = CATALOGS[catalog];

  if (!config) {
    throw new Error("Tipo de catálogo no válido.");
  }

  return config;
}

export async function getCatalogItems(catalog) {
  const config = getCatalogConfig(catalog);

  const { data, error } = await supabase
    .from(config.table)
    .select("*")
    .order("name", { ascending: true });

  if (error) throw error;

  return data.map((item) =>
    mapCatalogItem(item, config.classificationField)
  );
}

export async function createCatalogItem(catalog, itemData) {
  const config = getCatalogConfig(catalog);

  const { data, error } = await supabase
    .from(config.table)
    .insert({
      name: itemData.name.trim(),
      [config.classificationField]: itemData.classification,
    })
    .select("*")
    .single();

  if (error) throw error;

  return mapCatalogItem(data, config.classificationField);
}

export async function updateCatalogItem(catalog, itemId, itemData) {
  const config = getCatalogConfig(catalog);

  const { data, error } = await supabase
    .from(config.table)
    .update({
      name: itemData.name.trim(),
      [config.classificationField]: itemData.classification,
    })
    .eq("id", itemId)
    .select("*")
    .single();

  if (error) throw error;

  return mapCatalogItem(data, config.classificationField);
}

export async function setCatalogItemActive(catalog, itemId, isActive) {
  const config = getCatalogConfig(catalog);

  const { data, error } = await supabase
    .from(config.table)
    .update({ is_active: isActive })
    .eq("id", itemId)
    .select("*")
    .single();

  if (error) throw error;

  return mapCatalogItem(data, config.classificationField);
}
