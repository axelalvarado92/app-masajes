import { useMemo, useState } from "react";
import {
  ClipboardList,
  Eye,
  Pencil,
  UserRound,
} from "lucide-react";

import PageHeading from "../../../components/ui/PageHeading.jsx";
import MetricCard from "../../../components/ui/MetricCard.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import CareProcessForm from "../components/CareProcessForm.jsx";
import CareProcessDetails from "../components/CareProcessDetails.jsx";

const STATUS_LABELS = {
  in_progress: "En curso",
  paused: "Pausado",
  completed: "Completado",
  cancelled: "Cancelado",
};

const TIME_ZONE = "America/Argentina/Buenos_Aires";

function formatDate(date) {
  if (!date) return "—";

  return new Date(`${date}T12:00:00`).toLocaleDateString("es-AR", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function CareProcesses({
  processes,
  patients,
  people,
  loading,
  loadError,
  onRetry,
  showCreateForm,
  onAddProcess,
  onCancelCreate,
  onCreateProcess,
  onUpdateProcess,
  onChangeStatus,
  saving,
}) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [patientFilter, setPatientFilter] = useState("all");
  const [selectedProcessId, setSelectedProcessId] = useState(null);
  const [editingProcessId, setEditingProcessId] = useState(null);

  const patientsById = useMemo(() => {
    const peopleById = new Map(
      people.map((person) => [person.id, person])
    );

    return new Map(
      patients.map((patient) => {
        const person = peopleById.get(patient.personId);

        return [
          patient.id,
          {
            ...patient,
            person,
            name: person
              ? `${person.firstName} ${person.lastName ?? ""}`.trim()
              : "Paciente no encontrado",
          },
        ];
      })
    );
  }, [patients, people]);

  const patientOptions = [...patientsById.values()].filter(
    (patient) => patient.person
  );

  const rows = processes.map((process) => ({
    ...process,
    patient: patientsById.get(process.patientId),
  }));

  const visibleProcesses = rows.filter((process) => {
    const matchesStatus =
      statusFilter === "all" || process.status === statusFilter;

    const matchesPatient =
      patientFilter === "all" || process.patientId === patientFilter;

    return matchesStatus && matchesPatient;
  });

  const selectedProcess = rows.find(
    (process) => process.id === selectedProcessId
  );

  const editingProcess = rows.find(
    (process) => process.id === editingProcessId
  );

  const counts = {
    in_progress: processes.filter(
      (process) => process.status === "in_progress"
    ).length,
    paused: processes.filter(
      (process) => process.status === "paused"
    ).length,
    completed: processes.filter(
      (process) => process.status === "completed"
    ).length,
    cancelled: processes.filter(
      (process) => process.status === "cancelled"
    ).length,
  };

  function handleEdit(process) {
    setSelectedProcessId(null);
    setEditingProcessId(process.id);
  }

  async function handleEditSubmit(formData) {
    await onUpdateProcess(editingProcessId, formData);
    setEditingProcessId(null);
  }

  if (selectedProcess) {
    return (
      <CareProcessDetails
        process={selectedProcess}
        patient={selectedProcess.patient}
        onBack={() => setSelectedProcessId(null)}
        onEdit={() => handleEdit(selectedProcess)}
        onChangeStatus={onChangeStatus}
      />
    );
  }

  return (
    <>
      <PageHeading
        eyebrow="ATENCIÓN"
        title="Procesos"
        description="Organizá y seguí los procesos de atención de cada paciente."
        action={
          !showCreateForm && !editingProcess ? "Nuevo proceso" : undefined
        }
        onAction={onAddProcess}
      />

      {showCreateForm && (
        <CareProcessForm
          patients={patientOptions}
          onSubmit={onCreateProcess}
          onCancel={onCancelCreate}
          saving={saving}
        />
      )}

      {editingProcess && (
        <CareProcessForm
          key={editingProcess.id}
          patients={patientOptions}
          initialData={editingProcess}
          onSubmit={handleEditSubmit}
          onCancel={() => setEditingProcessId(null)}
          saving={saving}
        />
      )}

      {!showCreateForm && !editingProcess && (
        <>
          <div className="metrics-grid clients-metrics">
            <MetricCard
              icon={ClipboardList}
              label="En curso"
              value={loading ? "—" : counts.in_progress}
              detail="Procesos activos"
            />

            <MetricCard
              icon={ClipboardList}
              label="Pausados"
              value={loading ? "—" : counts.paused}
              detail="Pendientes de retomar"
              tone="tone-amber"
            />

            <MetricCard
              icon={ClipboardList}
              label="Finalizados"
              value={loading ? "—" : counts.completed}
              detail="Procesos completados"
              tone="tone-green"
            />
          </div>

          <div className="panel table-panel">
            <div className="panel-heading patient-directory-heading">
              <div>
                <h2>Registro de procesos</h2>
                <p>Procesos vinculados a las fichas de pacientes</p>
              </div>

              <div className="care-process-filters">
                <select
                  aria-label="Filtrar por estado"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <option value="all">Todos los estados</option>
                  {Object.entries(STATUS_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filtrar por paciente"
                  value={patientFilter}
                  onChange={(event) => setPatientFilter(event.target.value)}
                >
                  <option value="all">Todos los pacientes</option>
                  {patientOptions.map((patient) => (
                    <option key={patient.id} value={patient.id}>
                      {patient.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="patient-feedback">
                Cargando procesos...
              </div>
            ) : loadError ? (
              <div className="patient-feedback patient-load-error">
                <p>{loadError}</p>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={onRetry}
                >
                  Reintentar
                </button>
              </div>
            ) : (
              <>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Proceso</th>
                        <th>Paciente</th>
                        <th>Inicio</th>
                        <th>Cierre</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>

                    <tbody>
                      {visibleProcesses.map((process, index) => (
                        <tr key={process.id}>
                          <td>
                            <div className="table-person">
                              <div
                                className={`appointment-avatar avatar-tone-${index % 4}`}
                              >
                                <ClipboardList size={17} />
                              </div>
                              <strong>{process.name}</strong>
                            </div>
                          </td>

                          <td>
                            <div className="table-person">
                              <UserRound size={15} />
                              <span>
                                {process.patient?.name ??
                                  "Paciente no encontrado"}
                              </span>
                            </div>
                          </td>

                          <td>{formatDate(process.startDate)}</td>
                          <td>{formatDate(process.endDate)}</td>

                          <td>
                            <span
                              className={`care-process-status status-${process.status}`}
                            >
                              {STATUS_LABELS[process.status]}
                            </span>
                          </td>

                          <td>
                            <div className="patient-row-actions">
                              <button
                                type="button"
                                className="icon-button"
                                title="Ver proceso"
                                aria-label="Ver proceso"
                                onClick={() =>
                                  setSelectedProcessId(process.id)
                                }
                              >
                                <Eye size={16} />
                              </button>

                              <button
                                type="button"
                                className="icon-button"
                                title="Editar proceso"
                                aria-label="Editar proceso"
                                onClick={() => handleEdit(process)}
                              >
                                <Pencil size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {visibleProcesses.length === 0 && (
                  <EmptyState
                    text={
                      processes.length === 0
                        ? "Todavía no hay procesos registrados."
                        : "No hay procesos que coincidan con los filtros."
                    }
                  />
                )}
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}
