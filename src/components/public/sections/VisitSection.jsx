import "./VisitSection.css";
import { SITE, GOOGLE_MAPS_URL } from "../../../config/site";

const DAY = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

// Agrupa días consecutivos con el mismo horario: "Martes a sábado".
function hoursRows(schedule) {
  const open = new Set(schedule?.openDays || []);
  const ranges = (schedule?.intervals || []).map((r) => `${r.start}–${r.end}`).join(" · ");
  if (!open.size || !ranges) return [];
  const order = [1, 2, 3, 4, 5, 6, 0];
  const rows = [];
  let run = [];
  const flush = (isOpen) => {
    if (!run.length) return;
    const a = DAY[run[0]];
    const b = DAY[run[run.length - 1]].toLowerCase();
    const label = run.length === 1 ? a : run.length === 2 ? `${a} y ${b}` : `${a} a ${b}`;
    rows.push({ label, value: isOpen ? ranges : "Cerrado" });
    run = [];
  };
  let state = null;
  for (const d of order) {
    const isOpen = open.has(d);
    if (state !== null && isOpen !== state) flush(state);
    run.push(d);
    state = isOpen;
  }
  flush(state);
  // juntar "Lunes" cerrado con "Domingo" cerrado
  const closed = rows.filter((r) => r.value === "Cerrado");
  const opened = rows.filter((r) => r.value !== "Cerrado");
  if (closed.length > 1) {
    return [...opened, { label: closed.map((r, i) => (i ? r.label.toLowerCase() : r.label)).join(" y ").replace(/ y (?=.* y )/g, ", "), value: "Cerrado" }];
  }
  return [...opened, ...closed];
}

export default function VisitSection({ business }) {
  const address = business?.address || SITE.fallbackAddress;
  const [street, ...rest] = address.split(",");
  const rows = hoursRows(business?.schedule);
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;

  return (
    <div className="vis">
      <div className="visInfo">
        {rows.map((r) => (
          <div key={r.label}><b>{r.label}</b><span>{r.value}</span></div>
        ))}
        <div><b>{street.trim()}</b><span>{rest.join(",").trim()}</span></div>
        <a className="ngBtn ghost visCta" href={GOOGLE_MAPS_URL} target="_blank" rel="noreferrer">Cómo llegar</a>
      </div>
      <div className="visMap">
        <iframe title="Ubicación" src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      </div>
    </div>
  );
}
