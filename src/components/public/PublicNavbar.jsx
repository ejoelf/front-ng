import "./PublicNavbar.css";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

const LINKS = [
  ["inicio", "Inicio"],
  ["servicios", "Servicios"],
  ["equipo", "Equipo"],
  ["resenas", "Reseñas"],
  ["contacto", "Contacto"],
];

export default function PublicNavbar() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("inicio");
  const onHome = pathname === "/";

  // Cerrar el menú al cambiar de página (ajuste durante el render, sin efecto)
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Marca la sección visible mientras se hace scroll en la home.
  useEffect(() => {
    if (!onHome) return;
    const onScroll = () => {
      let cur = "inicio";
      for (const [id] of LINKS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) cur = id;
      }
      setActive(cur);
    };
    const first = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", onScroll);
    };
  }, [onHome]);

  return (
    <header className={`pubNav ${open ? "open" : ""}`}>
      <Link to="/" className="pubNavLogo" aria-label="Inicio">
        <img src="/LogoNG.png" alt="NG Nico Galicia Mens hair stylist" />
      </Link>

      <nav className="pubNavLinks" aria-label="Secciones">
        {LINKS.map(([id, label]) => (
          <Link
            key={id}
            to={`/#${id}`}
            className={onHome && active === id ? "on" : ""}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
      </nav>

      <div className="pubNavRight">
        <Link to="/turno" className={`pubNavTurno ${pathname === "/turno" ? "on" : ""}`}>
          Mi turno
        </Link>
        <button
          type="button"
          className="pubNavBurger"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "✕" : "☰"}
        </button>
      </div>
    </header>
  );
}
