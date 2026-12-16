import { FaWhatsapp } from "react-icons/fa";
import { waUrl } from "../../config/site";

export default function WhatsAppFloat() {
  return (
    <a
      className="waFloat"
      href={waUrl("¡Hola! Quería hacer una consulta.")}
      target="_blank"
      rel="noreferrer"
      aria-label="Escribinos por WhatsApp"
      title="Escribinos por WhatsApp"
    >
      <FaWhatsapp size={28} />
    </a>
  );
}
