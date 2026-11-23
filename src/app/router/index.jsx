export const routePaths = {
  Inicio: "/",
  Agenda: "/agenda",
  Pacientes: "/pacientes",
  Procesos: "/procesos",
  Eventos: "/eventos",
  Estadísticas: "/estadisticas",
  Configuración: "/configuracion",
};

export function getPageTitle(pathname) {
  const entry = Object.entries(routePaths).find(
    ([, path]) => path === pathname
  );

  return entry?.[0] ?? "Página no encontrada";
}

export function createAppRoutes({
  Dashboard,
  Agenda,
  Patients,
  CareProcesses,
  Events,
  Statistics,
  Settings,
  NotFound,
}) {
  return [
    { path: routePaths.Inicio, element: Dashboard },
    { path: routePaths.Agenda, element: Agenda },
    { path: routePaths.Pacientes, element: Patients },
    { path: routePaths.Procesos, element: CareProcesses },
    { path: routePaths.Eventos, element: Events },
    { path: routePaths.Estadísticas, element: Statistics },
    { path: routePaths.Configuración, element: Settings },
    { path: "*", element: NotFound },
  ];
}
