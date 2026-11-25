import { useState } from "react";
import { LockKeyhole, LogOut } from "lucide-react";
import { useAuth } from "../../../app/providers/AuthContext.js";

export function LoginScreen() {
  const { signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      const { error: authError } = await signIn(
        email.trim(),
        password
      );

      if (authError) {
        setError(
          "No se pudo iniciar sesión. Revisá el correo y la contraseña."
        );
      }
    } catch {
      setError(
        "Ocurrió un error al intentar iniciar sesión. Intentá nuevamente."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-card">
        <div className="auth-brand">
          <img src="/logo-masajes.png" alt="FN Masajes" />
          <div>
            <h1>FN Masajes</h1>
            <p>Panel administrativo</p>
          </div>
        </div>

        <div className="auth-heading">
          <h2>Iniciar sesión</h2>
          <p>Ingresá con tu cuenta para continuar.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="auth-email">Correo electrónico</label>
          <input
            id="auth-email"
            type="email"
            autoComplete="username"
            placeholder="correo@ejemplo.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="auth-password">Contraseña</label>
          <input
            id="auth-password"
            type="password"
            autoComplete="current-password"
            placeholder="Ingresá tu contraseña"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="primary-button auth-submit"
            type="submit"
            disabled={submitting}
          >
            <LockKeyhole size={16} />
            {submitting ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
      </section>
    </main>
  );
}

export function AuthLoading() {
  return (
    <main className="auth-screen">
      <div className="auth-loading">
        <div className="auth-spinner" />
        <p>Verificando acceso...</p>
      </div>
    </main>
  );
}

export function AccessDenied() {
  const { signOut } = useAuth();

  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  async function handleSignOut() {
    setError("");
    setSigningOut(true);

    try {
      const { error: signOutError } = await signOut();

      if (signOutError) {
        setError("No se pudo cerrar la sesión. Intentá nuevamente.");
      }
    } catch {
      setError("Ocurrió un error al cerrar la sesión.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-card auth-denied">
        <div className="auth-denied-icon">
          <LockKeyhole size={24} />
        </div>

        <h2>Acceso no autorizado</h2>
        <p>
          Tu cuenta no tiene permisos para acceder al panel administrativo.
        </p>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <button
          className="secondary-button"
          onClick={handleSignOut}
          disabled={signingOut}
        >
          <LogOut size={16} />
          {signingOut ? "Cerrando sesión..." : "Cerrar sesión"}
        </button>
      </section>
    </main>
  );
}