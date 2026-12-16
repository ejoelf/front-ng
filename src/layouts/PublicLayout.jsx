import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import "./PublicLayout.css";
import PublicNavbar from "../components/public/PublicNavbar";
import PublicFooter from "../components/public/PublicFooter";
import WhatsAppFloat from "../components/public/WhatsAppFloat";

export default function PublicLayout() {
  const { pathname, hash } = useLocation();

  // Al navegar a /#seccion desde otra página, bajar a esa sección.
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0 });
      return;
    }
    const id = hash.slice(1);
    let tries = 0;
    const t = setInterval(() => {
      const el = document.getElementById(id);
      if (el || ++tries > 20) {
        clearInterval(t);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 100);
    return () => clearInterval(t);
  }, [pathname, hash]);

  return (
    <div className="pubShell">
      <PublicNavbar />
      <main className="pubMain">
        <Outlet />
      </main>
      <PublicFooter />
      <WhatsAppFloat />
    </div>
  );
}
