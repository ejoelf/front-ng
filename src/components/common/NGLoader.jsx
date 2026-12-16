import "./NGLoader.css";
import { useEffect, useState } from "react";

export const WHATSAPP_URL = "https://wa.me/543585737060";

// Loader de la marca: tijera que corta y mensajes que van rotando.
// small: versión en línea para partes chicas (horarios, confirmar, etc.)
// failed + onRetry: muestra el estado de error con "Reintentar" y WhatsApp.
export default function NGLoader({
  msgs = ["Preparando todo", "Ya casi está"],
  cap = "",
  small = false,
  failed = false,
  onRetry,
  slowAfter = 12000,
}) {
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);
  const [slow, setSlow] = useState(false);
  const list = msgs.length ? msgs : ["Cargando"];

  useEffect(() => {
    if (failed || list.length < 2) return;
    let t2;
    const t = setInterval(() => {
      setOut(true);
      t2 = setTimeout(() => {
        setI((x) => (x + 1) % list.length);
        setOut(false);
      }, 350);
    }, 2600);
    return () => {
      clearInterval(t);
      clearTimeout(t2);
    };
  }, [failed, list.length]);

  useEffect(() => {
    if (small || failed) return;
    const t = setTimeout(() => setSlow(true), slowAfter);
    return () => clearTimeout(t);
  }, [small, failed, slowAfter]);

  if (failed) {
    return (
      <div className="ngl" role="alert">
        {cap ? <div className="nglCap">{cap}</div> : null}
        <div className="nglErr">
          <b>No pudimos cargar esta parte</b>
          <p>Puede ser un problema de conexión. Probá de nuevo o escribinos y te ayudamos.</p>
          <div className="nglRow">
            {onRetry ? <button type="button" onClick={onRetry}>Reintentar</button> : null}
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">WhatsApp</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`ngl ${small ? "sm" : ""}`} role="status" aria-live="polite">
      <svg className="nglSc" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
        <g className="b1"><path d="M32 30 L58 18" /><circle cx="14" cy="44" r="7" /><path d="M19 39 L32 30" /></g>
        <g className="b2"><path d="M32 30 L58 42" /><circle cx="14" cy="16" r="7" /><path d="M19 21 L32 30" /></g>
        <circle cx="32" cy="30" r="1.8" fill="currentColor" />
      </svg>
      {cap && !small ? <div className="nglCap">{cap}</div> : null}
      <div className={`nglMsg ${out ? "out" : ""}`}>{list[i % list.length]}…</div>
      {!small ? <div className="nglLine" /> : null}
      {!small ? (
        <div className={`nglSlow ${slow ? "on" : ""}`}>
          La primera visita del día puede demorar unos segundos más. Gracias por la paciencia.
        </div>
      ) : null}
    </div>
  );
}
