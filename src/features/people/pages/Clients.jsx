import {
  Heart,
  Star,
  UserRound,
  UsersRound,
} from "lucide-react";
import PageHeading from "../../../components/ui/PageHeading.jsx";
import MetricCard from "../../../components/ui/MetricCard.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";

export default function Clients({ clients, onAddClient }) {
  return (
    <>
      <PageHeading eyebrow="RELACIONES" title="Clientes" description="Consultá las fichas y el historial de las personas atendidas." action="Nuevo cliente" onAction={onAddClient} />
      <div className="metrics-grid clients-metrics">
        <MetricCard icon={UsersRound} label="Resultados" value={clients.length} detail="Con los filtros actuales" />
        <MetricCard icon={Heart} label="Sesiones acumuladas" value={clients.reduce((sum, client) => sum + client.visits, 0)} detail="En estos datos de ejemplo" tone="pink" />
        <MetricCard icon={Star} label="Visitas promedio" value={clients.length ? (clients.reduce((sum, client) => sum + client.visits, 0) / clients.length).toFixed(1) : "0"} detail="Por persona" />
      </div>
      <div className="panel table-panel">
        <div className="panel-heading"><div><h2>Directorio de clientes</h2><p>Información ficticia para explorar la interfaz</p></div></div>
        <div className="table-scroll"><table><thead><tr><th>Cliente</th><th>Última actividad</th><th>Servicio habitual</th><th>Sesiones</th><th>Estado</th></tr></thead><tbody>
          {clients.map((client, index) => <tr key={client.id}><td><div className="table-person"><div className={`appointment-avatar avatar-tone-${index % 4}`}><UserRound size={17} /></div><strong>{client.name}</strong></div></td><td>{client.date}</td><td>{client.service}</td><td>{client.visits}</td><td><span className={`table-status ${client.visits === 0 ? "new" : ""}`}>{client.visits === 0 ? "Nuevo" : "Registrado"}</span></td></tr>)}
        </tbody></table></div>
        {clients.length === 0 && <EmptyState text="No hay clientes que coincidan con la búsqueda." />}
      </div>
    </>
  );
}
