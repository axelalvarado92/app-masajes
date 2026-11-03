export default function NotFound({ onNavigate }) {
  return (
    <section className="panel">
      <h1>Página no encontrada</h1>
      <p>La sección que buscás no existe.</p>
      <button
        className="primary-button"
        onClick={() => onNavigate("Inicio")}
      >
        Volver al inicio
      </button>
    </section>
  );
}
