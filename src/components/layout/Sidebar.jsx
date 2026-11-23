
import { NavLink } from "react-router-dom";
import {
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MapPin,
  Settings,
  UsersRound,
  ClipboardCheck,
  X,
} from "lucide-react";

import ConnectionStatus from "../ui/ConnectionStatus.jsx";
import { routePaths } from "../../app/router/index.jsx";

const navigation = [
  { label: "Inicio", icon: LayoutDashboard },
  { label: "Agenda", icon: CalendarDays },
  { label: "Pacientes", icon: UsersRound },
  { label: "Procesos", icon: ClipboardList },
  { label: "Sesiones", icon: ClipboardCheck },
  { label: "Eventos", icon: MapPin },
  { label: "Estadísticas", icon: ChartNoAxesColumnIncreasing },
];

function Sidebar({
  mobileMenuOpen,
  onClose,
  userEmail,
  onSignOut,
}) {
  const initials = userEmail?.charAt(0).toUpperCase() ?? "A";

  return (
    <aside className={`sidebar ${mobileMenuOpen ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-mark">
          <img src="/logo-masajes.png" alt="Fn Masajes" />
        </div>

        <div>
          <strong>Franco Nicolás</strong>
          <span>Masajes</span>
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
          <NavLink
            key={label}
            to={routePaths[label]}
            end={label === "Inicio"}
            className={({ isActive }) =>
              `nav-item ${isActive ? "active" : ""}`
            }
            onClick={onClose}
          >
            {({ isActive }) => (
              <>
                <Icon size={19} strokeWidth={1.8} />
                <span>{label}</span>
                {isActive && <span className="active-dot" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <ConnectionStatus />

        <NavLink
          to={routePaths.Configuración}
          className={({ isActive }) =>
            `nav-item settings-item ${isActive ? "active" : ""}`
          }
          onClick={onClose}
        >
          <Settings size={19} strokeWidth={1.8} />
          <span>Configuración</span>
        </NavLink>

        <div className="profile">
          <div className="avatar avatar-owner">{initials}</div>

          <div className="profile-info">
            <strong>Administrador</strong>
            <span title={userEmail}>{userEmail}</span>
          </div>

          <button
            className="sidebar-logout"
            onClick={onSignOut}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
