import { Outlet, NavLink, useNavigate } from "react-router-dom";
import "./AdminLayout.css";
import { logout } from "../store/authStore";
import { useNotifications } from "../store/notificationsStore";
import { useState, useRef } from "react";

const LS_KEY = "tp_admin_sidebar_collapsed";

const ICONS = {
  dash: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
  agenda: '<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  clients: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4.5a4 4 0 010 7M22 21c0-3-1.6-5-4-5.6"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="1"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>',
  exports: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  monthly: '<path d="M4 20V11M10 20V4M16 20v-7M2 20h20"/>',
  settings: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  out: '<path d="M9 21H5a1 1 0 01-1-1V4a1 1 0 011-1h4M16 17l5-5-5-5M21 12H9"/>',
  chev: '<path d="M15 18l-6-6 6-6"/>',
  bell: '<path d="M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 004 0"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  site: '<path d="M14 3h7v7M10 14L21 3M21 14v6a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1h6"/>',
};

function Icon({ name, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  );
}

const NAV_ITEMS = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "dash" },
  { to: "/admin/calendar", label: "Agenda", icon: "agenda" },
  { to: "/admin/clients", label: "Clientes", icon: "clients" },
  { to: "/admin/cashbox", label: "Caja", icon: "cash" },
  { to: "/admin/exports", label: "Exportaciones", icon: "exports" },
  { to: "/admin/monthly", label: "Resumen mensual", icon: "monthly" },
  { to: "/admin/settings", label: "Ajustes", icon: "settings" },
];

export default function AdminLayout() {
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(LS_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  const { notifications, unread, markAllAsRead } = useNotifications();

  const [hoverOpen, setHoverOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const hoverRef = useRef(null);

  function toggleCollapsed() {
    setCollapsed((v) => {
      const next = !v;
      localStorage.setItem(LS_KEY, next ? "1" : "0");
      return next;
    });
  }

  function openMobile() {
    setMobileOpen(true);
  }

  function closeMobile() {
    setMobileOpen(false);
  }

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  function handleNotificationClick(notification) {
    if (!notification) return;

    if (notification.type === "contact") {
      window.open("https://mail.hostinger.com/v2/mailboxes/INBOX", "_blank");
      return;
    }

    const appointmentId = notification.data?.appointmentId;
    const dateStr = notification.data?.dateStr;

    if (appointmentId && dateStr) {
      setModalOpen(false);
      setHoverOpen(false);
      navigate(`/admin/calendar?highlight=${appointmentId}&date=${dateStr}`);
      return;
    }

    if (appointmentId) {
      setModalOpen(false);
      setHoverOpen(false);
      navigate(`/admin/calendar?highlight=${appointmentId}`);
      return;
    }

    setModalOpen(false);
    setHoverOpen(false);
    navigate("/admin/calendar");
  }

  function handleBellClick() {
    setModalOpen(true);
    markAllAsRead();
  }

  const bell = (
    <div
      className="adminNotificationWrapper"
      ref={hoverRef}
      onMouseEnter={() => setHoverOpen(true)}
      onMouseLeave={() => setHoverOpen(false)}
    >
      <button className="adminNotificationBell" onClick={handleBellClick} title="Notificaciones" aria-label="Notificaciones">
        <Icon name="bell" />
        {unread > 0 && <span className="notifBadge">{unread}</span>}
      </button>

      {hoverOpen && (
        <div className="notifDropdown">
          {notifications.length === 0 ? (
            <p className="notifEmpty">Sin notificaciones</p>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`notifItem notif-${n.type} ${n.read ? "read" : ""}`}
                onClick={() => handleNotificationClick(n)}
              >
                <strong>{n.title}</strong>
                <p>{n.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className={`adminShell ${collapsed ? "isCollapsed" : ""} ${mobileOpen ? "isMobileOpen" : ""}`}>
      <button className="adminOverlay" onClick={closeMobile} aria-label="Cerrar menú" />

      <aside className="adminSidebar">
        <div className="adminBrand">
          <img className="adminLogo" src="/LogoNG.png" alt="NG" />
          <button
            className="adminCollapseBtn"
            onClick={toggleCollapsed}
            title={collapsed ? "Desplegar menú" : "Plegar menú"}
            aria-label={collapsed ? "Desplegar menú" : "Plegar menú"}
          >
            <Icon name="chev" size={16} />
          </button>
        </div>

        <nav className="adminNav" onClick={closeMobile}>
          {NAV_ITEMS.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              title={it.label}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              <span className="navIcon"><Icon name={it.icon} /></span>
              <span className="navLabel">{it.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="adminSideFoot">
          <a className="adminSiteLink" href="/" target="_blank" rel="noreferrer" title="Ver la web">
            <span className="navIcon"><Icon name="site" /></span>
            <span className="navLabel">Ver la web</span>
          </a>
          <button className="adminLogout" onClick={handleLogout} title="Cerrar sesión">
            <span className="navIcon"><Icon name="out" /></span>
            <span className="navLabel">Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <main className="adminMain">
        <div className="adminTopbar">
          <button className="adminMobileMenuBtn" onClick={openMobile} aria-label="Abrir menú">
            <Icon name="menu" />
          </button>
          <img className="adminTopLogo" src="/LogoNG.png" alt="NG" />
          {bell}
        </div>

        <div className="adminContent">
          <Outlet />
        </div>
      </main>

      {modalOpen && (
        <div
          className="notifModalOverlay"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="notifModal"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Notificaciones</h2>

            <div className="notifModalList">
              {notifications.length === 0 ? (
                <p>Sin notificaciones</p>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`notifItem notif-${n.type}`}
                    onClick={() => handleNotificationClick(n)}
                  >
                    <strong>{n.title}</strong>
                    <p>{n.message}</p>
                  </div>
                ))
              )}
            </div>

            <button
              className="notifCloseBtn"
              onClick={() => setModalOpen(false)}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}