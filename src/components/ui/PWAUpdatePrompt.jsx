import { useState, useEffect } from "react";
import { RefreshCw, WifiOff, X } from "lucide-react";

export default function PWAUpdatePrompt() {
  // "update"   → nueva versión disponible
  // "offline"  → recursos offline listos
  // null       → nada que mostrar
  const [mode, setMode] = useState(null);

  // Callback devuelto por registerSW; se invoca cuando el usuario acepta actualizar
  const [updateSW, setUpdateSW] = useState(null);

  useEffect(() => {
    // Solo registramos en producción
    if (import.meta.env.DEV) return;

    // Variable local de control: evita setState si el componente ya se desmontó.
    // Debe declararse aquí, dentro del efecto, para que el cleanup pueda mutar
    // la misma referencia que cierran los callbacks.
    let mounted = true;

    import("virtual:pwa-register")
      .then(({ registerSW }) => {
        const swUpdate = registerSW({
          onOfflineReady() {
            if (mounted) setMode("offline");
          },
          onNeedRefresh() {
            if (mounted) setMode("update");
          },
          onRegisterError(error) {
            // Registramos el error sin mostrar un estado falso de "lista"
            console.error("[PWA] Error al registrar el Service Worker:", error);
          },
        });

        // Solo guardamos el callback si el componente sigue montado
        if (mounted) setUpdateSW(() => swUpdate);
      })
      .catch((error) => {
        console.error("[PWA] Error al importar virtual:pwa-register:", error);
      });

    return () => {
      // Marcamos como desmontado para que ningún callback posterior llame a setState.
      // No intentamos desregistrar el Service Worker.
      mounted = false;
    };
  }, []);

  function handleUpdate() {
    // Pasa true para recargar la página tras activar el nuevo SW
    updateSW?.(true);
  }

  function handleDismiss() {
    setMode(null);
  }

  if (!mode) return null;

  return (
    <div className="pwa-prompt" role="status" aria-live="polite">
      <span className="pwa-prompt-icon">
        {mode === "update" ? <RefreshCw size={16} /> : <WifiOff size={16} />}
      </span>

      <span className="pwa-prompt-message">
        {mode === "update"
          ? "Hay una nueva versión disponible."
          : "La aplicación está lista para usarse sin conexión."}
      </span>

      <div className="pwa-prompt-actions">
        {mode === "update" ? (
          <>
            <button className="pwa-btn pwa-btn-primary" onClick={handleUpdate}>
              Actualizar
            </button>
            <button className="pwa-btn pwa-btn-ghost" onClick={handleDismiss} aria-label="Más tarde">
              Más tarde
            </button>
          </>
        ) : (
          <button className="pwa-btn pwa-btn-ghost" onClick={handleDismiss} aria-label="Entendido">
            Entendido
          </button>
        )}
      </div>

      <button className="pwa-prompt-close" onClick={handleDismiss} aria-label="Cerrar aviso">
        <X size={14} />
      </button>
    </div>
  );
}
