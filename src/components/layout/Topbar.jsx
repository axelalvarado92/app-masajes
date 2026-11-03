import {
  Activity,
  ChevronRight,
  Menu,
  Search,
  X,
} from "lucide-react";

function Topbar({
  activePage,
  search,
  onSearchChange,
  onClearSearch,
  onOpenMobileMenu,
  onNotification,
}) {
  return (
    <header className="topbar">
      <button
        className="icon-button mobile-menu-button"
        onClick={onOpenMobileMenu}
        aria-label="Abrir menú"
      >
        <Menu size={22} />
      </button>

      <div className="breadcrumb">
        <span>Tu espacio</span>
        <ChevronRight size={14} />
        <strong>{activePage}</strong>
      </div>

      <div className="topbar-actions">
        <label className="search-box">
          <Search size={18} />

          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar clientes..."
            aria-label="Buscar clientes"
          />

          {search && (
            <button
              className="search-clear"
              onClick={onClearSearch}
              aria-label="Limpiar búsqueda"
            >
              <X size={15} />
            </button>
          )}
        </label>

        <button
          className="notification-button"
          onClick={onNotification}
          aria-label="Notificaciones"
        >
          <Activity size={19} />
          <span />
        </button>

        <div className="avatar avatar-owner top-avatar">SB</div>
      </div>
    </header>
  );
}

export default Topbar;