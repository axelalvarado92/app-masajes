# FN Masajes — Aplicación administrativa

Aplicación web progresiva (PWA) para la gestión administrativa de FN Masajes.

## Tecnologías

- React
- Vite
- Supabase (PostgreSQL y autenticación)
- React Router
- vite-plugin-pwa

## Requisitos

- Node.js
- npm

## Desarrollo local

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Crear el archivo de variables de entorno:

   ```bash
   cp .env.example .env.local
   ```

3. Completar `.env.local` con las credenciales del proyecto Supabase de desarrollo:

   ```env
   VITE_SUPABASE_URL=
   VITE_SUPABASE_ANON_KEY=
   ```

4. Iniciar Vite:

   ```bash
   npm run dev
   ```

## Validaciones

Ejecutar ESLint:

```bash
npm run lint
```

Generar la compilación de producción:

```bash
npm run build
```

Probar la compilación localmente:

```bash
npm run preview
```

## Despliegue

El frontend se publica en Netlify.

La configuración de `netlify.toml` establece:

- Comando de compilación: `npm run build`
- Directorio publicado: `dist`
- Redirección de rutas internas hacia `index.html`

En Netlify deben configurarse estas variables de entorno:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Los valores de producción deben corresponder al proyecto Supabase del profesional.

## Seguridad

- No subir `.env.local` ni otros archivos con credenciales.
- No utilizar la clave `service_role` en el frontend.
- El acceso administrativo se valida mediante `app_metadata.role = admin`.
- Las operaciones sobre la base de datos están protegidas mediante políticas RLS.
- No existe registro público de usuarios desde la aplicación.

## Base de datos

Las migraciones SQL se encuentran en `supabase/migrations/`.

El proyecto de desarrollo y el de producción deben mantenerse separados.

Antes de aplicar migraciones en producción, revisar el estado y el contenido de cada migración. No ejecutar reinicios destructivos sobre la base de datos de producción.
