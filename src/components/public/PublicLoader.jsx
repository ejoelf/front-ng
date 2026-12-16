import NGLoader from "../common/NGLoader";

// Compatibilidad: las pantallas que usaban PublicLoader ahora muestran el loader de la marca.
export default function PublicLoader({ title, msgs, small }) {
  return <NGLoader msgs={msgs || (title ? [String(title).replace(/…$/, "")] : undefined)} small={small} />;
}
