import "./PublicPage.css";
import "./ManageAppointment.css";

import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import NGLoader from "../../components/common/NGLoader";
import { labelApptStatus } from "../../utils/labels";
import { useToast } from "../../components/common/Toast";
import api from "../../services/http";
import { formatDateDMY, formatTimeHHMM } from "../../utils/format";

function getCodeFromURL(search) {
  return new URLSearchParams(search).get("code");
}

function toISODate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

const WHATSAPP_NUMBER = "543585737060";
const WHATSAPP_TEXT = encodeURIComponent(
  "¡Hola! Quería consultar por la reprogramación de mi turno."
);
const WA_HREF = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_TEXT}`;

export default function ManageAppointment() {
  const location = useLocation();
  const { show } = useToast();

  const audioRef = useRef(null);

  const toast = {
    success: (message) => show({ type: "success", message }),
    error: (message) => show({ type: "error", message }),
    info: (message) => show({ type: "info", message }),
  };

  const code = getCodeFromURL(location.search);

  const [appointmentsList, setAppointmentsList] = useState([]);
  const [searchMode, setSearchMode] = useState(!code);
  const [loading, setLoading] = useState(Boolean(code));
  const [appointment, setAppointment] = useState(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const [manualCode, setManualCode] = useState("");
  const [searchAttempts, setSearchAttempts] = useState(0);

  const [mode, setMode] = useState("view");
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleStaffId, setRescheduleStaffId] = useState("");
  const [staffOptions, setStaffOptions] = useState([]);
  const [loadingStaff, setLoadingStaff] = useState(false);

  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submittingReschedule, setSubmittingReschedule] = useState(false);
  const [submittingCancel, setSubmittingCancel] = useState(false);

  const [highlight, setHighlight] = useState(false);
  const [successState, setSuccessState] = useState(null);

  const [modal, setModal] = useState(null);

  useEffect(() => {
    audioRef.current = new Audio(
      "https://notificationsounds.com/storage/sounds/file-sounds-1150-pristine.mp3"
    );
  }, []);

  function playSound() {
    audioRef.current?.play().catch(() => {});
  }

  function resetSuccessState() {
    setSuccessState(null);
  }

  async function loadAppointmentByCode(targetCode) {
    if (!targetCode) return;

    try {
      setLoading(true);
      resetSuccessState();

      const { data } = await api.get(`/appointments/by-code/${targetCode}`);
      const nextAppointment = data?.appointment || null;

      setAppointment(nextAppointment);
      setSearchMode(false);
      setMode("view");
      setSelectedSlot(null);
      setSlots([]);
      setSearchAttempts(0);
      setManualCode("");
      setModal(null);
      setRescheduleDate(
        nextAppointment?.dateStr || toISODate(nextAppointment?.startAt)
      );
      setRescheduleStaffId(nextAppointment?.staffId || "");
    } catch (e) {
      toast.error(
        e?.response?.data?.error?.message || "No se pudo cargar el turno."
      );
      setAppointment(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!code) return;

    let alive = true;

    (async () => {
      try {
        setLoading(true);
        resetSuccessState();

        const { data } = await api.get(`/appointments/by-code/${code}`);

        if (!alive) return;

        const nextAppointment = data?.appointment || null;
        setAppointment(nextAppointment);
        setSearchMode(false);
        setRescheduleDate(
          nextAppointment?.dateStr || toISODate(nextAppointment?.startAt)
        );
        setRescheduleStaffId(nextAppointment?.staffId || "");
      } catch (e) {
        if (!alive) return;
        toast.error(
          e?.response?.data?.error?.message || "No se pudo cargar el turno."
        );
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [code]);

  useEffect(() => {
    if (mode !== "reschedule" || !appointment?.serviceId) return;

    let alive = true;

    (async () => {
      try {
        setLoadingStaff(true);

        // Endpoints públicos: esta página la usa el cliente sin sesión.
        const { data } = await api.get("/public/staff", { params: { images: 0 } });
        const fullStaff = Array.isArray(data?.staff) ? data.staff : [];

        let allowedStaff = fullStaff.filter((s) => s?.isActive !== false);

        try {
          const serviceRes = await api.get("/public/services", { params: { images: 0 } });
          const services = Array.isArray(serviceRes?.data?.services)
            ? serviceRes.data.services
            : [];
          const service = services.find(
            (s) => String(s.id) === String(appointment.serviceId)
          );

          const allowedList = Array.isArray(service?.allowedStaffIds)
            ? service.allowedStaffIds
            : service?.allowedStaff;

          if (Array.isArray(allowedList) && allowedList.length > 0) {
            const allowedIds = allowedList.map((s) =>
              typeof s === "object" ? String(s.id) : String(s)
            );

            allowedStaff = allowedStaff.filter((s) =>
              allowedIds.includes(String(s.id))
            );
          }
        } catch {
          // si falla services, seguimos con staff activo
        }

        if (!alive) return;

        setStaffOptions(allowedStaff);

        const stillExists = allowedStaff.some(
          (s) => String(s.id) === String(rescheduleStaffId || appointment.staffId)
        );

        if (stillExists) {
          setRescheduleStaffId((prev) => prev || appointment.staffId || "");
        } else if (allowedStaff[0]?.id) {
          setRescheduleStaffId(String(allowedStaff[0].id));
        }
      } catch (e) {
        if (!alive) return;
        setStaffOptions([]);
        toast.error(
          e?.response?.data?.error?.message ||
            "No se pudo cargar el listado de profesionales."
        );
      } finally {
        if (alive) setLoadingStaff(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [mode, appointment]);

  async function handleSearch() {
    setAppointmentsList([]);

    if (!String(name || "").trim() || !String(phone || "").trim()) {
      toast.error("Completá nombre y teléfono.");
      return;
    }

    try {
      setLoading(true);

      const { data } = await api.post("/appointments/search-public", {
        name: String(name || "").trim(),
        phone: String(phone || "").trim(),
      });

      const found = Array.isArray(data?.appointments) ? data.appointments : [];

      if (!found.length) {
        const nextAttempts = searchAttempts + 1;
        setSearchAttempts(nextAttempts);

        if (nextAttempts >= 2) {
          setModal("codeFallback");
        } else {
          toast.error("No encontramos turnos. Corroborá los datos ingresados.");
        }
        return;
      }

      setSearchAttempts(0);

      if (found.length === 1 && found[0]?.confirmationCode) {
        await loadAppointmentByCode(found[0].confirmationCode);
        return;
      }

      setAppointmentsList(found);
    } catch (e) {
      toast.error(
        e?.response?.data?.error?.message || "Error buscando turno."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSearchByManualCode() {
    const trimmedCode = String(manualCode || "").trim();

    if (!trimmedCode) {
      toast.error("Ingresá el código de confirmación.");
      return;
    }

    await loadAppointmentByCode(trimmedCode);
  }

  useEffect(() => {
    if (
      mode !== "reschedule" ||
      !appointment ||
      !rescheduleDate ||
      !rescheduleStaffId
    ) {
      return;
    }

    let alive = true;

    (async () => {
      try {
        setLoadingSlots(true);
        setSelectedSlot(null);

        const { data } = await api.get("/public/availability", {
          params: {
            dateStr: rescheduleDate,
            serviceId: appointment.serviceId,
            staffId: rescheduleStaffId,
          },
        });

        if (!alive) return;

        setSlots(Array.isArray(data?.slots) ? data.slots : []);
      } catch (e) {
        if (!alive) return;
        setSlots([]);
        toast.error(
          e?.response?.data?.error?.message || "Error cargando horarios."
        );
      } finally {
        if (alive) setLoadingSlots(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [mode, appointment, rescheduleDate, rescheduleStaffId]);

  async function handleCancel() {
    if (submittingCancel) return;

    try {
      setSubmittingCancel(true);

      await api.post("/appointments/cancel-by-code", {
        code: code || appointment?.confirmationCode,
      });

      const cancelledAppointment = appointment
        ? { ...appointment, status: "cancelled" }
        : appointment;

      setAppointment(cancelledAppointment);
      setMode("view");
      setModal(null);
      setSuccessState({
        type: "cancelled",
        appointment: cancelledAppointment,
      });

      playSound();
      toast.success("Turno cancelado.");
    } catch (e) {
      toast.error(e?.response?.data?.error?.message || "Error cancelando.");
    } finally {
      setSubmittingCancel(false);
    }
  }

  async function handleReschedule() {
    if (!selectedSlot?.startAt) {
      toast.error("Elegí un horario.");
      return;
    }

    if (submittingReschedule) return;

    try {
      setSubmittingReschedule(true);

      const { data } = await api.post("/appointments/reschedule-by-code", {
        code: code || appointment?.confirmationCode,
        newStartAtISO: selectedSlot.startAt,
        newStaffId: rescheduleStaffId,
      });

      let updatedAppointment = data?.appointment || null;

      if (!updatedAppointment && appointment?.confirmationCode) {
        const refreshed = await api.get(
          `/appointments/by-code/${appointment.confirmationCode}`
        );
        updatedAppointment = refreshed?.data?.appointment || null;
      }

      if (updatedAppointment) {
        setAppointment(updatedAppointment);
        setRescheduleDate(
          updatedAppointment?.dateStr || toISODate(updatedAppointment?.startAt)
        );
        setRescheduleStaffId(updatedAppointment?.staffId || "");
      }

      setMode("view");
      setSlots([]);
      setSelectedSlot(null);

      setHighlight(true);
      setTimeout(() => setHighlight(false), 2000);

      setSuccessState({
        type: "rescheduled",
        appointment: updatedAppointment || appointment,
      });

      playSound();
      toast.success("Turno reprogramado.");
    } catch (e) {
      toast.error(
        e?.response?.data?.error?.message || "No se pudo reprogramar."
      );
    } finally {
      setSubmittingReschedule(false);
    }
  }

  function handleOpenReschedule() {
    if (!appointment) return;

    if (appointment.status === "cancelled") {
      toast.error("No podés reprogramar un turno cancelado.");
      return;
    }

    if ((appointment.rescheduleCount || 0) >= 2) {
      setModal("limit");
      return;
    }

    setRescheduleDate(
      appointment?.dateStr || toISODate(appointment?.startAt) || todayISO()
    );
    setRescheduleStaffId(appointment?.staffId || "");
    setSelectedSlot(null);
    setMode("reschedule");
  }

  function resetToSearch() {
    setAppointment(null);
    setAppointmentsList([]);
    setSearchMode(true);
    setMode("view");
    setSelectedSlot(null);
    setSlots([]);
    setSearchAttempts(0);
    setManualCode("");
    setModal(null);
    setRescheduleDate("");
    setRescheduleStaffId("");
    setStaffOptions([]);
    setSubmittingReschedule(false);
    setSubmittingCancel(false);
    resetSuccessState();
  }

  const staffLabel = (s) => `${s?.firstName ?? ""} ${s?.lastName ?? ""}`.trim() || s?.name || "";

  function Modal() {
    if (!modal) return null;
    const close = () => {
      if (!submittingCancel) setModal(null);
    };
    return (
      <div className="maOverlay" onClick={close}>
        <div className="maModal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
          <button className="maClose" onClick={close} aria-label="Cerrar">✕</button>

          {modal === "cancel" && (
            <>
              <h3>¿Cancelar turno?</h3>
              <p>Esta acción no se puede deshacer. Se libera el horario y te avisamos por email.</p>
              {submittingCancel ? (
                <NGLoader small msgs={["Cancelando tu turno"]} />
              ) : (
                <div className="maActions">
                  <button className="maDanger" onClick={handleCancel}>Sí, cancelar</button>
                  <button className="ngBtn ghost" onClick={close}>Volver</button>
                </div>
              )}
            </>
          )}

          {modal === "limit" && (
            <>
              <h3>Límite alcanzado</h3>
              <p>Este turno ya se reprogramó 2 veces. Para cambiarlo de nuevo, escribinos y lo vemos juntos.</p>
              <div className="maActions">
                <a className="ngBtn" href={WA_HREF} target="_blank" rel="noreferrer">Escribir por WhatsApp</a>
                <button className="ngBtn ghost" onClick={close}>Cerrar</button>
              </div>
            </>
          )}

          {modal === "codeFallback" && (
            <>
              <h3>No pudimos encontrar tu turno</h3>
              <p>Revisá los datos o usá el código de confirmación que figura en el email que recibiste al reservar.</p>
              <label className="maF">
                <span>Código de confirmación</span>
                <input inputMode="numeric" placeholder="Ej: 482915" value={manualCode} onChange={(e) => setManualCode(e.target.value)} />
              </label>
              <div className="maActions">
                <button className="ngBtn" onClick={handleSearchByManualCode}>Buscar por código</button>
                <button className="ngBtn ghost" onClick={close}>Cerrar</button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  const Head = ({ title = "Mi turno", text }) => (
    <div className="pHead">
      <h1>{title}</h1>
      {text ? <p>{text}</p> : null}
    </div>
  );

  const Details = ({ rows }) => (
    <div className="maGrid">
      {rows.map(([label, value]) => (
        <div key={label}>
          <small>{label}</small>
          <b>{value || "—"}</b>
        </div>
      ))}
    </div>
  );

  if (searchMode) {
    return (
      <main className="pPage">
        <Head text="Ingresá tu nombre y teléfono para ver tu turno. Desde acá podés reprogramarlo o cancelarlo." />
        <form
          className="maSearch"
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
        >
          <label className="maF"><span>Nombre y apellido</span><input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
          <label className="maF"><span>Teléfono</span><input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" /></label>
          <button className="ngBtn" type="submit" disabled={loading}>Buscar turno</button>
        </form>

        {loading ? <NGLoader msgs={["Buscando tu turno", "Revisando la agenda", "Ya casi está"]} /> : null}

        {!loading && appointmentsList.length > 0 ? (
          <div className="maList nglReveal">
            <div className="cap">Encontramos {appointmentsList.length} turnos</div>
            {appointmentsList.map((a) => (
              <div key={a.id} className="maItem">
                <div>
                  <b>{a.serviceName}</b>
                  <span>{formatDateDMY(a.startAt)} · {formatTimeHHMM(a.startAt)}</span>
                </div>
                <button className="ngBtn ghost" onClick={() => loadAppointmentByCode(a.confirmationCode)}>Gestionar</button>
              </div>
            ))}
          </div>
        ) : null}

        <p className="maHint">¿Tenés el código del email? <button type="button" onClick={() => setModal("codeFallback")}>Buscar por código</button></p>
        <Modal />
      </main>
    );
  }

  if (loading) {
    return (
      <main className="pPage">
        <Head />
        <NGLoader msgs={["Buscando tu turno", "Revisando la agenda", "Ya casi está"]} />
      </main>
    );
  }

  if (!appointment) {
    return (
      <main className="pPage">
        <Head text="No encontramos información para mostrar." />
        <div className="maActions">
          <button className="ngBtn" onClick={resetToSearch}>Buscar otro turno</button>
          <Link className="ngBtn ghost" to="/">Volver al inicio</Link>
        </div>
      </main>
    );
  }

  if (successState) {
    const appt = successState.appointment || appointment;
    const cancelled = successState.type === "cancelled";
    return (
      <main className="pPage">
        <div className={`maDone nglReveal ${cancelled ? "bad" : ""}`}>
          <div className="cap">{cancelled ? "Turno cancelado" : "Turno reprogramado"}</div>
          <h1>{cancelled ? "Listo, lo cancelamos." : "¡Listo, quedó reprogramado!"}</h1>
          <p>
            {cancelled
              ? "Te enviamos la confirmación por email. Cuando quieras, sacás un turno nuevo."
              : "Te enviamos el nuevo detalle por email para que lo tengas a mano."}
          </p>
          <Details
            rows={[
              ["Servicio", appt?.serviceName],
              ["Con", appt?.staffName],
              [cancelled ? "Fecha original" : "Nueva fecha", formatDateDMY(appt?.startAt)],
              [cancelled ? "Hora original" : "Nueva hora", formatTimeHHMM(appt?.startAt)],
            ]}
          />
          <div className="maActions center">
            {cancelled ? <Link className="ngBtn" to="/reservar">Reservar otro turno</Link> : null}
            <button className={`ngBtn ${cancelled ? "ghost" : ""}`} onClick={resetToSearch}>Gestionar otro turno</button>
            <Link className="ngBtn ghost" to="/">Volver al inicio</Link>
          </div>
        </div>
      </main>
    );
  }

  const isCancelled = appointment.status === "cancelled";
  const used = appointment.rescheduleCount || 0;

  return (
    <main className="pPage">
      <Head text="Revisá tu reserva. Podés reprogramarla o cancelarla desde acá." />

      <div className={`maCard nglReveal ${highlight ? "hl" : ""}`}>
        <div className="maTop">
          <div>
            <div className="cap">Código</div>
            <div className="maCode">{appointment.confirmationCode || "—"}</div>
          </div>
          <span className={`maSt ${isCancelled ? "bad" : ""}`}>{labelApptStatus(appointment.status)}</span>
        </div>

        <Details
          rows={[
            ["Servicio", appointment.serviceName],
            ["Con", appointment.staffName],
            ["Día", formatDateDMY(appointment.startAt)],
            ["Hora", formatTimeHHMM(appointment.startAt)],
          ]}
        />
        <p className="maSmall">
          {appointment.clientName}
          {appointment.clientPhone ? ` · ${appointment.clientPhone}` : ""}
          {appointment.clientEmail ? ` · ${appointment.clientEmail}` : ""}
          {" · "}Reprogramaciones usadas: {used}/2
        </p>

        {mode === "view" ? (
          <div className="maActions">
            <button className="ngBtn" onClick={handleOpenReschedule} disabled={isCancelled}>Reprogramar</button>
            <button className="maDanger" onClick={() => setModal("cancel")} disabled={isCancelled}>Cancelar turno</button>
            <a className="ngBtn ghost" href={WA_HREF} target="_blank" rel="noreferrer">Escribir por WhatsApp</a>
            <button className="maLink" onClick={resetToSearch}>Buscar otro turno</button>
          </div>
        ) : null}

        {mode === "reschedule" ? (
          <div className="maRe nglReveal">
            <div className="cap">Elegí el profesional</div>
            {loadingStaff ? (
              <NGLoader small msgs={["Trayendo el equipo"]} />
            ) : staffOptions.length === 0 ? (
              <p className="maEmpty">No hay profesionales disponibles para este servicio.</p>
            ) : (
              <div className="maOpts">
                {staffOptions.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    disabled={submittingReschedule}
                    className={`maOpt ${String(st.id) === String(rescheduleStaffId) ? "sel" : ""}`}
                    onClick={() => {
                      setRescheduleStaffId(String(st.id));
                      setSelectedSlot(null);
                    }}
                  >
                    {staffLabel(st)}
                  </button>
                ))}
              </div>
            )}

            <label className="maF maDate">
              <span>Nueva fecha</span>
              <input
                type="date"
                value={rescheduleDate}
                min={todayISO()}
                onChange={(e) => {
                  setRescheduleDate(e.target.value);
                  setSelectedSlot(null);
                }}
                disabled={submittingReschedule}
              />
            </label>

            <div className="cap">Horarios disponibles</div>
            {loadingSlots ? (
              <NGLoader small msgs={["Buscando horarios libres", "Revisando la agenda"]} />
            ) : slots.length === 0 ? (
              <p className="maEmpty">No hay horarios libres ese día con ese profesional. Probá otra fecha.</p>
            ) : (
              <div className="maSlots">
                {slots.map((sl) => (
                  <button
                    key={sl.startAt}
                    type="button"
                    className={`maSlot ${selectedSlot?.startAt === sl.startAt ? "sel" : ""}`}
                    onClick={() => !submittingReschedule && setSelectedSlot(sl)}
                    disabled={submittingReschedule}
                  >
                    {sl.label || formatTimeHHMM(sl.startAt)}
                  </button>
                ))}
              </div>
            )}

            {submittingReschedule ? (
              <NGLoader small msgs={["Reprogramando tu turno"]} />
            ) : (
              <div className="maActions">
                <button className="ngBtn" onClick={handleReschedule} disabled={!selectedSlot || !rescheduleStaffId}>Confirmar reprogramación</button>
                <button className="ngBtn ghost" onClick={() => setMode("view")}>Volver</button>
              </div>
            )}
          </div>
        ) : null}
      </div>

      <Modal />
    </main>
  );
}
