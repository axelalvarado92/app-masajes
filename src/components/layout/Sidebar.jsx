import {
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  ChevronDown,
  Heart,
  LayoutDashboard,
  MapPin,
  Settings,
  UsersRound,
  X,
} from "lucide-react";

const navigation = [
  { label: "Inicio", icon: LayoutDashboard },
  { label: "Agenda", icon: CalendarDays },
  { label: "Clientes", icon: UsersRound },
  { label: "Eventos", icon: MapPin },
  { label: "Estadísticas", icon: ChartNoAxesColumnIncreasing },
];

function Sidebar({ activePage, onNavigate, mobileMenuOpen, onClose }) {
  return (
    <aside className={`sidebar ${mobileMenuOpen ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-mark">
          <img src="/logo-masajes.png" alt="Fn Masajes" />
        </div>

        <div>
          <strong>Fn Masajes</strong>
          <span>Masajes & Bienestar</span>
        </div>

        <button
          className="icon-button mobile-close"
          onClick={onClose}
          aria-label="Cerrar menú"
        >
          <X size={20} />
        </button>
      </div>

      <span className="nav-caption">MENÚ PRINCIPAL</span>

      <nav className="navigation">
        {navigation.map(({ label, icon: Icon }) => (
          <button
            key={label}
            className={`nav-item ${activePage === label ? "active" : ""}`}
            onClick={() => onNavigate(label)}
          >
            <Icon size={19} strokeWidth={1.8} />
            <span>{label}</span>
            {activePage === label && <span className="active-dot" />}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-tip">
          <div className="tip-icon">
            <Heart size={18} />
          </div>
          <strong>Un momento para vos</strong>
          <p>
            Organizá tu trabajo y dedicá más tiempo a lo importante.
          </p>
        </div>

        <button
          className={`nav-item settings-item ${
            activePage === "Configuración" ? "active" : ""
          }`}
          onClick={() => onNavigate("Configuración")}
        >
          <Settings size={19} strokeWidth={1.8} />
          <span>Configuración</span>
        </button>

        <div className="profile">
          <div className="avatar avatar-owner">SB</div>
          <div className="profile-info">
            <strong>Tu espacio</strong>
            <span>Cuenta de demostración</span>
          </div>
          <ChevronDown size={16} />
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;