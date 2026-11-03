export default function MetricCard({ icon: Icon, label, value, detail, tone = "violet" }) {
  return (
    <article className="metric-card">
      <div className={`metric-icon ${tone}`}><Icon size={21} strokeWidth={1.8} /></div>
      <div className="metric-info">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
    </article>
  );
}
