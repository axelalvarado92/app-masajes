# FN Masajes — Aplicación administrativa

Aplicación web administrativa desarrollada para digitalizar y centralizar la gestión operativa de un profesional independiente de masajes.

La solución permite administrar pacientes, turnos, sesiones, procesos de atención y eventos desde una única plataforma. Está diseñada como una aplicación responsive e instalable (PWA), con una arquitectura modular y una infraestructura basada en servicios cloud.

## Características principales

- **Dashboard:** visualización de indicadores y actividad general.
- **Gestión de personas y pacientes:** registro y administración de información y antecedentes administrativos.
- **Agenda y turnos:** organización de citas, estados y reprogramaciones.
- **Sesiones:** registro y seguimiento de las atenciones realizadas.
- **Procesos de atención:** seguimiento de tratamientos y evolución administrativa de cada paciente.
- **Eventos:** organización de actividades y registro de contactos.
- **Catálogos:** administración de tratamientos y zonas corporales.
- **Estadísticas:** consulta de información y métricas de actividad.
- **Marketing básico:** gestión de información y consentimiento para comunicaciones comerciales.
- **Perfil y seguridad:** administración del acceso a la aplicación.

## Arquitectura y tecnologías

La aplicación utiliza una arquitectura frontend modular y una plataforma Backend as a Service (BaaS), evitando mantener un servidor backend propio.

| Capa | Tecnologías |
|---|---|
| Frontend | React, JavaScript, Vite |
| Enrutamiento | React Router |
| Estilos | CSS |
| Backend / BaaS | Supabase |
| Base de datos | PostgreSQL |
| Autenticación | Supabase Auth |
| Seguridad de datos | Row Level Security (RLS) |
| Hosting | Netlify |
| PWA | vite-plugin-pwa |
| Control de versiones | Git y GitHub |

### Organización del proyecto

El código está organizado por responsabilidades para facilitar el mantenimiento y la evolución de la aplicación.

```text
src/
├── app/           # Configuración y navegación
├── components/    # Componentes reutilizables
├── features/      # Funcionalidades organizadas por dominio
├── services/      # Integraciones y acceso a servicios externos
├── hooks/         # Hooks personalizados
├── utils/         # Funciones auxiliares
├── styles/        # Estilos globales y tema
└── main.jsx       # Punto de entrada
```

La separación por funcionalidades permite mantener aislada la lógica de cada área del negocio y reducir el acoplamiento entre componentes.

## Modelo de datos

La persistencia se implementa sobre PostgreSQL mediante Supabase.

El modelo contempla entidades diferenciadas para representar los principales conceptos del negocio:

- **Personas:** información de contacto.
- **Pacientes:** fichas administrativas vinculadas a personas.
- **Turnos:** citas programadas y sus estados.
- **Sesiones:** registro de atenciones efectivamente realizadas.
- **Procesos de atención:** seguimiento de tratamientos a lo largo del tiempo.
- **Eventos y contactos:** organización de actividades y registro de personas vinculadas.

Se utilizan identificadores UUID, claves primarias y foráneas, restricciones de integridad, índices y funciones de base de datos para proteger la consistencia de la información.

### Decisiones de diseño

- Separación entre personas y pacientes: no todo contacto o persona que agenda un turno necesita convertirse en paciente.
- Separación entre turnos y sesiones: una cita programada representa una atención futura; una sesión representa una atención efectivamente realizada.
- La información relacionada se vincula mediante claves foráneas y relaciones entre entidades.
- Las reglas de integridad se implementan en la base de datos cuando corresponde, evitando depender exclusivamente de las validaciones del frontend.

## Seguridad

La seguridad se implementa en distintas capas:

- **Supabase Auth:** autenticación de usuarios.
- **Autorización:** validación del rol administrativo mediante `app_metadata`.
- **Row Level Security:** políticas de acceso a nivel de base de datos.
- **Funciones SQL:** operaciones de negocio ejecutadas bajo las reglas de seguridad correspondientes.
- **Variables de entorno:** configuración independiente para desarrollo y producción.
- **Claves