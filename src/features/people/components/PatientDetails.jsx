
import { ArrowLeft, CalendarDays, Mail, Phone, Pencil, UserRound } from "lucide-react";

function formatDate(value) {
  if (!value) return "No especificada";

  return new Date(`${value}T00:00:00`).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function DetailItem({ label, value }) {
  return (
    <div className="patient-detail-item">
      <span>{label}</span>
      <strong>{value || "No especificado"}</strong>
    </div>
  );
}

export default function PatientDetails({
  patient,
  onBack,
  onEdit,
}) {
  const person = patient.person;

  return (
    <section className="panel patient-details-panel">
      <div className="panel-heading">
        <div>
          <span className="patient-details-eyebrow">FICHA DEL PACIENTE</span>
          <h2>
            {person.firstName} {person.lastName}
          </h2>
          <p>
            {patient.isActive ? "Paciente activo" : "Paciente inactivo"}
          </p>
        </div>

        <div className="patient-details-actions">
          <button
            type="button"
            className="patient-back-button"
            onClick={onBack}
          >
            <ArrowLeft size={16} />
            Volver
          </button>

          <button
            type="button"
            className="primary-button"
            onClick={onEdit}
          >
            <Pencil size={16} />
            Editar
          </button>
        </div>
      </div>

      <div className="patient-details-section">
        <h3>
          <UserRound size={17} />
          Datos personales
        </h3>

        <div className="patient-details-grid">
          <DetailItem label="Nombre" value={person.firstName} />
          <DetailItem label="Apellido" value={person.lastName} />
          <DetailItem
            label="Teléfono"
            value={person.phone || "Sin teléfono"}
          />
          <DetailItem
            label="Correo electrónico"
            value={person.email || "Sin correo"}
          />
          <DetailItem
            label="Fecha de nacimiento"
            value={formatDate(patient.birthDate)}
          />
        </div>
      </div>

      <div className="patient-details-section">
        <h3>Información administrativa</h3>

        <div className="patient-details-grid">
          <DetailItem
            label="Estado"
            value={patient.isActive ? "Activo" : "Inactivo"}
          />
          <DetailItem
            label="Origen de captación"
            value={patient.acquisitionSource}
          />
          <DetailItem
            label="Detalle del origen"
            value={patient.acquisitionSourceDetail}
          />
          <DetailItem
            label="Consentimiento comercial"
            value={person.marketingConsent ? "Sí" : "No"}
          />
          <DetailItem
            label="Fecha de registro"
            value={formatDate(patient.createdAt?.slice(0, 10))}
          />
        </div>

        <div className="patient-detail-notes">
          <span>Notas administrativas</span>
          <p>
            {patient.administrativeNotes || "Sin notas administrativas."}
          </p>
        </div>
      </div>

      <div className="patient-details-section">
        <h3>
          <CalendarDays size={17} />
          Contacto
        </h3>

        <div className="patient-detail-contact">
          <span><Phone size={15} /> {person.phone || "Sin teléfono"}</span>
          <span><Mail size={15} /> {person.email || "Sin correo"}</span>
        </div>
      </div>
    </section>
  );
}
