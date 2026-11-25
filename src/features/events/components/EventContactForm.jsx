
import { useState } from "react";
import { Save, UserPlus, Trash2 } from "lucide-react";

function getPersonName(person) {
  if (!person) return "Persona no encontrada";

  return `${person.firstName} ${person.lastName ?? ""}`.trim();
}

function EventContactItem({
  contact,
  person,
  saving,
  onUpdate,
  onRemove,
}) {
  const [notes, setNotes] = useState(contact.notes ?? "");
  const [error, setError] = useState("");

  async function handleUpdate(event) {
    event.preventDefault();
    setError("");

    try {
      await onUpdate(contact.id, notes);
    } catch (updateError) {
      setError(updateError.message || "No se pudieron guardar las notas.");
    }
  }

  async function handleRemove() {
    setError("");

    try {
      await onRemove(contact.id);
    } catch (removeError) {
      setError(
        removeError.message ||
          "No se pudo quitar el contacto. Puede estar vinculado a una ficha de paciente."
      );
    }
  }

  return (
    <form className="event-contact-item" onSubmit={handleUpdate}>
      <div className="event-contact-item-heading">
        <strong>{getPersonName(person)}</strong>

        <button
          type="button"
          className="icon-button event-contact-remove"
          onClick={handleRemove}
          disabled={saving}
          aria-label={`Quitar contacto ${getPersonName(person)}`}
          title="Quitar contacto"
        >
          <Trash2 size={15} />
        </button>
      </div>

      <label>
        Notas del contacto
        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={2}
          maxLength={2000}
          placeholder="Contexto del contacto..."
          disabled={saving}
        />
      </label>

      {error && (
        <p className="patient-feedback error" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="secondary-button event-contact-save"
        disabled={saving || notes === (contact.notes ?? "")}
      >
        <Save size={14} />
        Guardar notas
      </button>
    </form>
  );
}

export default function EventContactForm({
  eventId,
  people,
  contacts,
  saving,
  onAdd,
  onUpdate,
  onRemove,
}) {
  const [personId, setPersonId] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const linkedPersonIds = new Set(
    contacts.map((contact) => contact.personId)
  );

  const availablePeople = people.filter(
    (person) => !linkedPersonIds.has(person.id)
  );

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!personId) {
      setError("Seleccioná una persona.");
      return;
    }

    try {
      await onAdd({
        eventId,
        personId,
        notes,
      });

      setPersonId("");
      setNotes("");
    } catch (submitError) {
      setError(
        submitError.message || "No se pudo vincular la persona."
      );
    }
  }

  return (
    <div className="event-contacts">
      <div className="event-contacts-heading">
        <strong>Contactos del evento</strong>
        <span>{contacts.length}</span>
      </div>

      {contacts.length > 0 ? (
        <div className="event-contact-list">
          {contacts.map((contact) => (
            <EventContactItem
              key={contact.id}
              contact={contact}
              person={people.find(
                (person) => person.id === contact.personId
              )}
              saving={saving}
              onUpdate={onUpdate}
              onRemove={onRemove}
            />
          ))}
        </div>
      ) : (
        <p className="event-contacts-empty">
          Todavía no hay contactos vinculados.
        </p>
      )}

      <form className="event-contact-add" onSubmit={handleSubmit}>
        <label>
          Vincular persona existente
          <select
            value={personId}
            onChange={(event) => setPersonId(event.target.value)}
            disabled={saving || availablePeople.length === 0}
          >
            <option value="">Seleccionar persona</option>
            {availablePeople.map((person) => (
              <option key={person.id} value={person.id}>
                {getPersonName(person)}
              </option>
            ))}
          </select>
        </label>

        <label>
          Notas del contacto
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={2}
            maxLength={2000}
            placeholder="Contexto del contacto..."
            disabled={saving || availablePeople.length === 0}
          />
        </label>

        {availablePeople.length === 0 && (
          <p className="event-contacts-empty">
            {people.length === 0
              ? "Primero necesitás registrar personas."
              : "Todas las personas existentes ya están vinculadas."}
          </p>
        )}

        {error && (
          <p className="patient-feedback error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="secondary-button event-contact-save"
          disabled={saving || !personId}
        >
          <UserPlus size={15} />
          Vincular contacto
        </button>
      </form>
    </div>
  );
}
