import "./PublicPage.css";
import "./Booking.css";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import NGLoader from "../../components/common/NGLoader";
import { buildThumbs, readThumbs } from "../../utils/thumbs";
import { useToast } from "../../components/common/Toast";
import api from "../../services/http";
import { toISODate } from "../../utils/date";
import { formatDateDMY, formatTimeHHMM } from "../../utils/format";

function todayISO() {
  return toISODate(new Date());
}

function safeTrim(v) {
  return String(v ?? "").trim();
}

function capitalizeWords(value) {
  return safeTrim(value)
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/(^|[\s-])(\S)/g, (_m, sep, ch) => sep + ch.toUpperCase());
}

function isHalfHourSlot(startAtISO) {
  const d = new Date(startAtISO);
  const m = d.getMinutes();
  return m === 0 || m === 30;
}

const ars = (n) => `$${Number(n || 0).toLocaleString("es-AR")}`;
const WD = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const WDL = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

function nextDays(n) {
  const out = [];
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  for (let i = 0; i < n; i++) {
    out.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

function dateLabel(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d, 12);
  return `${WDL[dt.getDay()][0].toUpperCase()}${WDL[dt.getDay()].slice(1)} ${d}/${m}`;
}

export default function Booking() {
  const { show } = useToast();

  const toast = {
    success: (message, title = "") => show({ type: "success", title, message }),
    error: (message, title = "") => show({ type: "error", title, message }),
    info: (message, title = "") => show({ type: "info", title, message }),
    warning: (message, title = "") => show({ type: "warning", title, message }),
  };

  const [services, setServices] = useState([]);
  const [allStaff, setAllStaff] = useState([]);
  const [loadingBase, setLoadingBase] = useState(true);
  const [openDays, setOpenDays] = useState(null);
  const [photos, setPhotos] = useState(readThumbs);
  const days = useMemo(() => nextDays(21), []);

  const [serviceId, setServiceId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [date, setDate] = useState(todayISO());
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [slotError, setSlotError] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");

  const [done, setDone] = useState(false);
  const [doneInfo, setDoneInfo] = useState(null);

  // NUEVO STATE
  const [isSubmitting, setIsSubmitting] = useState(false);

  function resetBooking() {
    setDone(false);
    setDoneInfo(null);
    setSelectedSlot(null);
    setSlotError(false);
    setFirstName("");
    setLastName("");
    setClientPhone("");
    setEmail("");
    setNotes("");
  }

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoadingBase(true);

        const [sv, st, biz] = await Promise.all([
          api.get("/public/services", { params: { images: 0 } }),
          api.get("/public/staff", { params: { images: 0 } }),
          api.get("/public/business").catch(() => null),
        ]);
        const od = biz?.data?.business?.schedule?.openDays;
        if (alive && Array.isArray(od) && od.length) setOpenDays(od);

        if (!alive) return;

        const nextServices = Array.isArray(sv?.data?.services) ? sv.data.services : [];
        const nextStaff = Array.isArray(st?.data?.staff) ? st.data.staff : [];

        setServices(nextServices);
        setAllStaff(nextStaff);

        if (!serviceId && nextServices[0]?.id) setServiceId(nextServices[0].id);
        if (!staffId && nextStaff[0]?.id) setStaffId(nextStaff[0].id);
      } catch (e) {
        if (!alive) return;
        toast.error(e?.response?.data?.error?.message || "No se pudo cargar Servicios/Staff.");
      } finally {
        if (alive) setLoadingBase(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  // Fotos del equipo: si falta alguna miniatura, se traen por detrás
  // cuando la página ya está lista (no demora la reserva).
  useEffect(() => {
    if (loadingBase || !allStaff.length) return;
    if (allStaff.every((st) => photos[st.id])) return;
    let alive = true;
    api
      .get("/public/staff")
      .then((res) => buildThumbs(res?.data?.staff))
      .then((t) => alive && setPhotos(t))
      .catch(() => {});
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadingBase, allStaff]);

  const staff = useMemo(() => {
    const s = services.find((x) => x.id === serviceId);
    const allowed = s?.allowedStaffIds;

    if (!allowed || allowed.length === 0) return allStaff;

    return allStaff.filter((st) => allowed.includes(st.id));
  }, [allStaff, services, serviceId]);

  useEffect(() => {
    if (!serviceId && services[0]?.id) {
      setServiceId(services[0].id);
    }
  }, [services, serviceId]);

  useEffect(() => {
    if (!staffId && staff[0]?.id) {
      setStaffId(staff[0].id);
      return;
    }

    if (staffId && staff.length > 0 && !staff.some((s) => s.id === staffId)) {
      setStaffId(staff[0].id);
      setSelectedSlot(null);
    }
  }, [staff, staffId]);

  const selectedService = services.find((s) => s.id === serviceId);
  const selectedStaff = staff.find((s) => s.id === staffId);

  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => {
    let alive = true;

    (async () => {
      if (!serviceId || !staffId || !date) {
        setSlots([]);
        return;
      }

      try {
        setLoadingSlots(true);

        const { data } = await api.get("/public/availability", {
          params: { dateStr: date, staffId, serviceId },
        });

        if (!alive) return;

        const raw = Array.isArray(data?.slots) ? data.slots : [];
        const normalized = raw
          .filter((sl) => sl?.startAt && isHalfHourSlot(sl.startAt))
          .map((sl) => ({
            ...sl,
            label: sl.label || formatTimeHHMM(sl.startAt),
          }));

        setSlots(normalized);
      } catch (e) {
        if (!alive) return;
        setSlots([]);
        toast.error(e?.response?.data?.error?.message || "No se pudieron cargar horarios.");
      } finally {
        if (alive) setLoadingSlots(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [serviceId, staffId, date]);

  useEffect(() => {
    if (!selectedSlot) return;

    const stillExists = slots.some((s) => s.startAt === selectedSlot.startAt);
    if (!stillExists) setSelectedSlot(null);
  }, [slots, selectedSlot]);

  function validate() {
    if (!selectedSlot) {
      setSlotError(true);
      toast.error("Elegí un horario disponible.");
      return false;
    }

    const fn = safeTrim(firstName);
    const ln = safeTrim(lastName);
    const ph = safeTrim(clientPhone);
    const em = safeTrim(email);

    if (!fn) {
      toast.error("Poné el nombre.");
      return false;
    }

    if (!ln) {
      toast.error("Poné el apellido.");
      return false;
    }

    if (!ph) {
      toast.error("Poné un WhatsApp/teléfono.");
      return false;
    }

    if (!em) {
      toast.error("Poné un email.");
      return false;
    }

    return true;
  }

  async function onSubmit(e) {
    e.preventDefault();

    if (isSubmitting) return;

    if (!validate()) return;

    const normalizedFirstName = capitalizeWords(firstName);
    const normalizedLastName = capitalizeWords(lastName);
    const normalizedPhone = safeTrim(clientPhone);
    const normalizedEmail = safeTrim(email).toLowerCase();
    const normalizedNotes = safeTrim(notes) || null;
    const fullName = `${normalizedFirstName} ${normalizedLastName}`.trim();

    const payload = {
      serviceId,
      staffId,
      startAt: selectedSlot.startAt,
      client: {
        firstName: normalizedFirstName,
        lastName: normalizedLastName,
        phone: normalizedPhone,
        email: normalizedEmail,
      },
      notes: normalizedNotes,
      channel: "web",
    };

    try {
      setIsSubmitting(true);

      const { data } = await api.post("/appointments/public", payload);

      toast.success("Turno reservado correctamente ✅");

      const appt = data?.appointment || null;
      const startAt = appt?.startAt || payload.startAt;

      setDoneInfo({
        name: fullName,
        service: selectedService?.name ?? "Servicio",
        staff: selectedStaff?.name ?? "Staff",
        date: formatDateDMY(startAt),
        time: formatTimeHHMM(startAt),
        code: appt?.confirmationCode || "",
      });

      setDone(true);
    } catch (e2) {
      toast.error(
        e2?.response?.data?.error?.message || "No se pudo reservar.\nIntentá de nuevo."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const staffName = (s) => (s ? `${s.firstName ?? ""} ${s.lastName ?? ""}`.trim() || s.name : "");
  const pickDate = (iso) => {
    setDate(iso);
    setSelectedSlot(null);
    setSlotError(false);
  };
  // La etiqueta viene en hora del local (HH:MM): con eso se separa mañana/tarde
  const hourOf = (s) => Number(String(s.label || "").slice(0, 2));
  const morning = slots.filter((s) => hourOf(s) < 13);
  const afternoon = slots.filter((s) => hourOf(s) >= 13);

  if (done) {
    return (
      <main className="pPage">
        <div className="bkDone nglReveal">
          <div className="cap">Turno reservado</div>
          <h1>¡Listo, te esperamos!</h1>
          {doneInfo?.code ? (
            <>
              <p>Tu código de confirmación</p>
              <div className="bkCode">{doneInfo.code}</div>
            </>
          ) : null}
          {doneInfo ? (
            <div className="bkRows">
              <div><span className="cap">Cliente</span><span>{doneInfo.name}</span></div>
              <div><span className="cap">Servicio</span><span>{doneInfo.service}</span></div>
              <div><span className="cap">Con</span><span>{doneInfo.staff}</span></div>
              <div><span className="cap">Día y hora</span><span>{doneInfo.date} · {doneInfo.time}</span></div>
            </div>
          ) : null}
          <p>Te mandamos los datos por email. Desde “Mi turno” podés reprogramar o cancelar.</p>
          <div className="bkDoneActions">
            <Link className="ngBtn" to="/turno">Ir a Mi turno</Link>
            <button type="button" className="ngBtn ghost" onClick={resetBooking}>Reservar otro turno</button>
            <Link className="ngBtn ghost" to="/">Volver al inicio</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="pPage">
      <div className="pHead">
        <h1>Reservar turno</h1>
        <p>Elegí el servicio, con quién y el horario. Te llega la confirmación por email.</p>
      </div>

      {loadingBase ? (
        <NGLoader cap="Reservar turno" msgs={["Preparando la agenda", "Trayendo servicios y equipo", "Ya casi está"]} />
      ) : (
        <form className="bk nglReveal" onSubmit={onSubmit}>
          <div className="bkSteps">
            <div className="bkStep">
              <h3><span>01</span>Servicio</h3>
              <div className="bkOpts">
                {services.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    className={`bkOpt ${s.id === serviceId ? "sel" : ""}`}
                    onClick={() => {
                      setServiceId(s.id);
                      setSelectedSlot(null);
                      setSlotError(false);
                    }}
                  >
                    <span><b>{s.name}</b>{s.durationMin ? <small>{s.durationMin} min</small> : null}</span>
                    <span className="bkPr">{ars(s.price)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bkStep">
              <h3><span>02</span>Con quién</h3>
              <div className="bkOpts">
                {staff.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    className={`bkOpt bkStaff ${s.id === staffId ? "sel" : ""}`}
                    onClick={() => {
                      setStaffId(s.id);
                      setSelectedSlot(null);
                      setSlotError(false);
                    }}
                  >
                    {photos[s.id] ? <img src={photos[s.id]} alt="" /> : <i className="bkAv">{(s.firstName || s.name || "?")[0]}</i>}
                    <span><b>{staffName(s)}</b>{Array.isArray(s.skills) && s.skills.length ? <small>{s.skills.join(" · ")}</small> : null}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bkStep">
              <h3><span>03</span>Día</h3>
              <div className="bkDays">
                {days.map((d) => {
                  const iso = toISODate(d);
                  const closed = openDays ? !openDays.includes(d.getDay()) : false;
                  return (
                    <button
                      type="button"
                      key={iso}
                      disabled={closed}
                      className={`bkDay ${iso === date ? "sel" : ""}`}
                      onClick={() => pickDate(iso)}
                      title={closed ? "Cerrado" : undefined}
                    >
                      <small>{WD[d.getDay()]}</small>
                      <b>{d.getDate()}</b>
                    </button>
                  );
                })}
              </div>
              <label className="bkOther">
                <span className="cap">Otra fecha</span>
                <input type="date" value={date} min={todayISO()} onChange={(e) => pickDate(e.target.value)} />
              </label>
            </div>

            <div className={`bkStep ${slotError ? "isError" : ""}`}>
              <h3><span>04</span>Horario</h3>
              {loadingSlots ? (
                <NGLoader small msgs={["Buscando horarios libres", "Revisando la agenda"]} />
              ) : slots.length === 0 ? (
                <p className="bkEmpty">No hay horarios libres ese día con {staffName(selectedStaff) || "ese profesional"}. Probá otro día o con otra persona del equipo.</p>
              ) : (
                <div className="nglReveal">
                  {[["Mañana", morning], ["Tarde", afternoon]].map(([label, list]) =>
                    list.length ? (
                      <div key={label} className="bkSlotGroup">
                        <div className="cap">{label}</div>
                        <div className="bkSlots">
                          {list.map((sl) => (
                            <button
                              key={sl.startAt}
                              type="button"
                              className={`bkSlot ${selectedSlot?.startAt === sl.startAt ? "sel" : ""}`}
                              onClick={() => {
                                setSelectedSlot(sl);
                                setSlotError(false);
                              }}
                            >
                              {sl.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null
                  )}
                </div>
              )}
            </div>

            <div className="bkStep">
              <h3><span>05</span>Tus datos</h3>
              <div className="bkFields">
                <label className="bkF"><span>Nombre</span><input value={firstName} onChange={(e) => setFirstName(e.target.value)} onBlur={() => setFirstName((p) => capitalizeWords(p))} placeholder="Juan" autoComplete="given-name" /></label>
                <label className="bkF"><span>Apellido</span><input value={lastName} onChange={(e) => setLastName(e.target.value)} onBlur={() => setLastName((p) => capitalizeWords(p))} placeholder="Pérez" autoComplete="family-name" /></label>
                <label className="bkF"><span>WhatsApp / Teléfono</span><input value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="358 123 4567" inputMode="tel" autoComplete="tel" /></label>
                <label className="bkF"><span>Email</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="juan@gmail.com" autoComplete="email" /></label>
                <label className="bkF full"><span>Observaciones (opcional)</span><textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ej: no muy corto…" /></label>
              </div>
            </div>
          </div>

          <aside className="bkSum">
            <h4>Tu turno</h4>
            <div className="bkRows">
              <div><span className="cap">Servicio</span><span>{selectedService?.name || "—"}</span></div>
              <div><span className="cap">Con</span><span>{staffName(selectedStaff) || "—"}</span></div>
              <div><span className="cap">Día</span><span>{date ? dateLabel(date) : "—"}</span></div>
              <div><span className="cap">Hora</span><span>{selectedSlot?.label || "Elegí un horario"}</span></div>
              {selectedService?.durationMin ? <div><span className="cap">Duración</span><span>{selectedService.durationMin} min</span></div> : null}
            </div>
            <div className="bkTotal"><span className="cap">Total</span><b>{selectedService ? ars(selectedService.price) : "—"}</b></div>
            {isSubmitting ? (
              <NGLoader small msgs={["Reservando tu turno", "Confirmando el horario"]} />
            ) : (
              <button type="submit" className="ngBtn bkSubmit">Confirmar turno</button>
            )}
            <p>Se paga en el local. Después podés reprogramar o cancelar desde “Mi turno”.</p>
          </aside>
        </form>
      )}
    </main>
  );
}
