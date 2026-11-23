
import { useEffect, useState } from "react";
import { Info, Pencil, Plus, Power, Save } from "lucide-react";
import {
  createCatalogItem,
  getCatalogItems,
  setCatalogItemActive,
  updateCatalogItem,
} from "../../../services/catalogs/catalogService.js";

const CATALOG_CONFIG = {
  treatments: {
    title: "Tratamientos",
    description: "Tipos de tratamientos que pueden registrarse en las sesiones.",
    classificationLabel: "Categoría",
    classifications: [
      { value: "sports_massage", label: "Masajes deportivos" },
      { value: "decontracting", label: "Descontracturantes" },
      { value: "injuries", label: "Lesiones" },
      { value: "wellness_relaxation", label: "Bienestar y relajación" },
    ],
  },
  bodyAreas: {
    title: "Zonas corporales",
    description: "Zonas del cuerpo que pueden asociarse a las sesiones.",
    classificationLabel: "Grupo",
    classifications: [
      { value: "head_neck", label: "Cabeza y cuello" },
      { value: "back_torso", label: "Espalda y torso" },
      { value: "upper_limbs", label: "Miembros superiores" },
      { value: "lower_limbs", label: "Miembros inferiores" },
    ],
  },
};

function CatalogSection({
  catalog,
  items,
  onSave,
  onToggleActive,
}) {
  const config = CATALOG_CONFIG[catalog];

  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState({
    name: "",
    classification: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function openCreateForm() {
    setEditingItem(null);
    setForm({
      name: "",
      classification: config.classifications[0].value,
    });
    setError("");
  }

  function openEditForm(item) {
    setEditingItem(item);
    setForm({
      name: item.name,
      classification: item.classification,
    });
    setError("");
  }

  function closeForm() {
    if (saving) return;

    setEditingItem(null);
    setForm({ name: "", classification: "" });
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const normalizedName = form.name.trim();

    if (!normalizedName) {
      setError("Ingresá un nombre.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSave(catalog, editingItem?.id ?? null, {
        name: normalizedName,
        classification: form.classification,
      });

      setEditingItem(null);
      setForm({ name: "", classification: "" });
      setError("");
    } catch (submissionError) {
      setError(
        submissionError.code === "23505"
          ? "Ya existe un elemento con ese nombre en este catálogo."
          : submissionError.message || "No se pudo guardar el elemento."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(item) {
    setError("");

    try {
      await onToggleActive(catalog, item.id, !item.isActive);
    } catch (toggleError) {
      setError(
        toggleError.message || "No se pudo modificar el estado del elemento."
      );
    }
  }

  function getClassificationLabel(value) {
    return (
      config.classifications.find((item) => item.value === value)?.label ??
      value
    );
  }

  return (
    <section className="panel catalog-panel">
      <div className="catalog-heading">
        <div>
          <h3>{config.title}</h3>
          <p>{config.description}</p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={openCreateForm}
        >
          <Plus size={16} />
          Agregar
        </button>
      </div>

      <div className="catalog-summary">
        <span>{items.filter((item) => item.isActive).length} activos</span>
        <span>{items.filter((item) => !item.isActive).length} inactivos</span>
      </div>

      {(editingItem !== null || form.classification !== "") && (
        <form className="catalog-form" onSubmit={handleSubmit}>
          <label>
            Nombre
            <input
              type="text"
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              placeholder="Ingresá un nombre"
              maxLength={100}
              required
            />
          </label>

          <label>
            {config.classificationLabel}
            <select
              value={form.classification}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  classification: event.target.value,
                }))
              }
              required
            >
              {config.classifications.map((classification) => (
                <option
                  key={classification.value}
                  value={classification.value}
                >
                  {classification.label}
                </option>
              ))}
            </select>
          </label>

          {error && <p className="catalog-feedback error">{error}</p>}

          <div className="catalog-form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={closeForm}
              disabled={saving}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="primary-button"
              disabled={saving}
            >
              <Save size={16} />
              {saving ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="catalog-empty">
          <Info size={18} />
          <p>Todavía no hay elementos configurados.</p>
        </div>
      ) : (
        <div className="catalog-list">
          {items.map((item) => (
            <div className="catalog-item" key={item.id}>
              <div className="catalog-item-info">
                <strong>{item.name}</strong>
                <span>{getClassificationLabel(item.classification)}</span>
                <span
                  className={`catalog-status ${
                    item.isActive ? "active" : "inactive"
                  }`}
                >
                  {item.isActive ? "Activo" : "Inactivo"}
                </span>
              </div>

              <div className="catalog-item-actions">
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => openEditForm(item)}
                  aria-label={`Editar ${item.name}`}
                  title="Editar"
                >
                  <Pencil size={16} />
                </button>

                <button
                  type="button"
                  className="icon-button"
                  onClick={() => handleToggle(item)}
                  aria-label={
                    item.isActive
                      ? `Desactivar ${item.name}`
                      : `Activar ${item.name}`
                  }
                  title={item.isActive ? "Desactivar" : "Activar"}
                >
                  <Power size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && editingItem === null && form.classification === "" && (
        <p className="catalog-feedback error">{error}</p>
      )}
    </section>
  );
}

export default function SettingsPage() {
  const [catalogs, setCatalogs] = useState({
    treatments: [],
    bodyAreas: [],
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  async function loadCatalogs() {
    setLoading(true);
    setLoadError("");

    try {
      const [treatments, bodyAreas] = await Promise.all([
        getCatalogItems("treatments"),
        getCatalogItems("bodyAreas"),
      ]);

      setCatalogs({ treatments, bodyAreas });
    } catch (error) {
      setLoadError(error.message || "No se pudieron cargar los catálogos.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
  
    async function initializeCatalogs() {
      try {
        const [treatments, bodyAreas] = await Promise.all([
          getCatalogItems("treatments"),
          getCatalogItems("bodyAreas"),
        ]);
  
        if (!cancelled) {
          setCatalogs({ treatments, bodyAreas });
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error.message || "No se pudieron cargar los catálogos."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
  
    initializeCatalogs();
  
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSave(catalog, itemId, itemData) {
    const savedItem = itemId
      ? await updateCatalogItem(catalog, itemId, itemData)
      : await createCatalogItem(catalog, itemData);

    setCatalogs((current) => ({
      ...current,
      [catalog]: itemId
        ? current[catalog].map((item) =>
            item.id === itemId ? savedItem : item
          )
        : [...current[catalog], savedItem].sort((a, b) =>
            a.name.localeCompare(b.name)
          ),
    }));
  }

  async function handleToggleActive(catalog, itemId, isActive) {
    const updatedItem = await setCatalogItemActive(
      catalog,
      itemId,
      isActive
    );

    setCatalogs((current) => ({
      ...current,
      [catalog]: current[catalog].map((item) =>
        item.id === itemId ? updatedItem : item
      ),
    }));
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Configuración</h1>
          <p>Administrá los datos y opciones de la aplicación.</p>
        </div>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <h2>Identidad de FN Masajes</h2>
        </div>

        <div className="settings-brand">
          <img src="/logo-masajes.png" alt="FN Masajes" />
          <div>
            <strong>FN Masajes</strong>
            <span>Administración de masajes</span>
          </div>
        </div>

        <div className="settings-colors">
          <div>
            <span className="color-swatch" style={{ background: "#0B0D12" }} />
            <span>Fondo</span>
          </div>
          <div>
            <span className="color-swatch" style={{ background: "#151922" }} />
            <span>Superficie</span>
          </div>
          <div>
            <span className="color-swatch" style={{ background: "#0293EF" }} />
            <span>Primario</span>
          </div>
        </div>
      </section>

      <div className="catalogs-section">
        <div className="catalogs-section-heading">
          <div>
            <h2>Catálogos</h2>
            <p>
              Configurá los tratamientos y las zonas corporales disponibles
              para registrar las sesiones.
            </p>
          </div>
        </div>

        {loading ? (
          <p className="catalog-feedback">Cargando catálogos...</p>
        ) : loadError ? (
          <div className="catalog-load-error">
            <p>{loadError}</p>
            <button
              type="button"
              className="secondary-button"
              onClick={loadCatalogs}
            >
              Reintentar
            </button>
          </div>
        ) : (
          <div className="catalogs-grid">
            <CatalogSection
              catalog="treatments"
              items={catalogs.treatments}
              onSave={handleSave}
              onToggleActive={handleToggleActive}
            />

            <CatalogSection
              catalog="bodyAreas"
              items={catalogs.bodyAreas}
              onSave={handleSave}
              onToggleActive={handleToggleActive}
            />
          </div>
        )}
      </div>
    </div>
  );
}
