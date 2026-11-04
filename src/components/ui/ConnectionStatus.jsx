import { useState, useEffect } from "react";

export default function ConnectionStatus() {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    function handleOnline() { setOnline(true); }
    function handleOffline() { setOnline(false); }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <div className="connection-status" aria-live="polite">
      <span className={`connection-dot ${online ? "online" : "offline"}`} />
      <span>{online ? "Con conexión" : "Sin conexión"}</span>
    </div>
  );
}
