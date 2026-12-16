import "./ContactSection.css";
import { FaWhatsapp, FaInstagram } from "react-icons/fa";
import { FiPhone, FiMail } from "react-icons/fi";
import { SITE, waUrl } from "../../../config/site";

export default function ContactSection() {
  const items = [
    { href: waUrl("¡Hola! Quería hacer una consulta."), icon: <FaWhatsapp />, label: "WhatsApp", value: SITE.phoneDisplay, ext: true },
    { href: `tel:${SITE.phoneTel}`, icon: <FiPhone />, label: "Teléfono", value: "Llamar" },
    { href: `mailto:${SITE.email}`, icon: <FiMail />, label: "Email", value: SITE.email },
    { href: SITE.instagramUrl, icon: <FaInstagram />, label: "Instagram", value: `@${SITE.instagramUser}`, ext: true },
  ];
  return (
    <div className="ctc">
      {items.map((it) => (
        <a key={it.label} href={it.href} {...(it.ext ? { target: "_blank", rel: "noreferrer" } : {})}>
          <div className="ctcL">{it.icon}<span>{it.label}</span></div>
          <b>{it.value}</b>
        </a>
      ))}
    </div>
  );
}
