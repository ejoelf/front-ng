import "./ServicesSection.css";
import { Link } from "react-router-dom";

const ars = (n) => `$${Number(n || 0).toLocaleString("es-AR")}`;

function ordered(services) {
  return (Array.isArray(services) ? services.slice() : []).sort((a, b) => {
    const d = (Number(a?.displayOrder) || 0) - (Number(b?.displayOrder) || 0);
    return d || String(a?.name || "").localeCompare(String(b?.name || ""), "es");
  });
}

export default function ServicesSection({ services }) {
  const list = ordered(services);

  return (
    <div className="svc">
      {list.length === 0 ? (
        <p className="svcEmpty">No hay servicios cargados por el momento.</p>
      ) : (
        <div className="svcList">
          {list.map((s) => (
            <div key={s.id} className="svcItem">
              <div>
                <b>{s.name || "Servicio"}</b>
                {s.durationMin ? <span className="svcMeta">{s.durationMin} min</span> : null}
              </div>
              <span className="svcPrice">{ars(s.price)}</span>
            </div>
          ))}
        </div>
      )}
      <Link to="/reservar" className="ngBtn ghost svcCta">Reservar turno</Link>
    </div>
  );
}
