import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";

export default function Agenda({ clients, onAddClient }) {
  return (
    <>
      <PageHeading eyebrow="ORGANIZACIÓN" title="Agenda" description="Consultá tus próximos turnos y organizá las sesiones." action="Registrar turno" onAction={onAddClient} />
      <div className="agenda-layout">
        <div className="panel">
          <div className="panel-heading"><div><h2>Próximas sesiones</h2><p>Turnos de ejemplo</p></div><span className="period-pill"><CalendarDays size={14} /> Noviembre</span></div>
          <div className="agenda-date"><button className="icon-button"><ChevronLeft size={18} /></button><strong>Semana del 17 al 23 de noviembre</strong><button className="icon-button"><ChevronRight size={18} /></button></div>
          <div className="agenda-days">
            {["Lun|17", "Mar|18", "Mié|19", "Jue|20", "Vie|21", "Sáb|22", "Dom|23"].map((day, index) => {
              const [label, number] = day.split("|");
              return <div key={day} className={`agenda-day ${index === 1 ? "selected" : ""}`}><span>{label}</span><strong>{number}</strong></div>;
            })}
          </div>
          <div className="agenda-appointments">
            {clients.map((client, index) => (
              <div className="agenda-row" key={client.id}>
                <span className="agenda-time">{["10:30", "12:00", "14:30", "09:00", "11:00"][index % 5]}</span>
                <span className="agenda-line" />
                <div className="agenda-card">
                  <div><strong>{client.name}</strong><span>{client.service}</span></div>
                  <span className="status-pill">Programado</span>
                </div>
              </div>
            ))}
            {clients.length === 0 && <EmptyState text="No hay turnos que coincidan con la búsqueda." />}
          </div>
        </div>
        <div className="panel agenda-side">
          <div className="panel-heading"><div><h2>Resumen del día</h2><p>Vista ilustrativa</p></div></div>
          <div className="agenda-summary"><span>Turnos de ejemplo</span><strong>{clients.length}</strong><small>Personas en el listado</small></div>
          <div className="agenda-summary soft"><span>Tiempo estimado</span><strong>{clients.length * 60} min</strong><small>Asumiendo una hora por sesión</small></div>
          <div className="agenda-note"><Sparkles size={18} /><p>Más adelante podremos agregar duración, ubicación, estado del turno y recordatorios.</p></div>
        </div>
      </div>
    </>
  );
}
