import "./PublicFooter.css";
import { Link } from "react-router-dom";
import { SITE, waUrl } from "../../config/site";

export default function PublicFooter() {
  return (
    <footer className="pubFoot">
      <div>
        <img className="pubFootLogo" src="/LogoNG.png" alt="NG" />
        <p>General Paz 16, Las Higueras · {SITE.phoneDisplay}</p>
      </div>
      <div className="pubFootCol">
        <a href={SITE.instagramUrl} target="_blank" rel="noreferrer">Instagram</a>
        <a href={waUrl("¡Hola! Quería hacer una consulta.")} target="_blank" rel="noreferrer">WhatsApp</a>
        <a href={`mailto:${SITE.email}`}>Email</a>
      </div>
      <div className="pubFootCol">
        <Link to="/#servicios">Servicios</Link>
        <Link to="/turno">Mi turno</Link>
        <Link to="/privacidad">Política de privacidad</Link>
      </div>
      <div className="pubFootLegal">
        <span>© {new Date().getFullYear()} NG · Nico Galicia. Todos los derechos reservados.</span>
        <span>
          Sitio desarrollado por{" "}
          <a className="nd" href={SITE.nexoUrl} target="_blank" rel="noreferrer">NexoDigital</a>
          {" · "}
          <Link to="/admin/login">Acceso privado</Link>
        </span>
      </div>
    </footer>
  );
}
