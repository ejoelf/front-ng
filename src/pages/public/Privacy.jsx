import "./PublicPage.css";
import { SITE } from "../../config/site";

export default function Privacy() {
  return (
    <main className="pPage pText">
      <div className="pHead">
        <h1>Política de privacidad</h1>
        <p>Cómo usamos los datos que nos dejás al reservar o al escribirnos.</p>
      </div>

      <h2>Qué datos pedimos</h2>
      <p>Para reservar un turno pedimos nombre, apellido, teléfono y email, y opcionalmente observaciones. Si nos escribís, recibimos los datos que vos nos mandes.</p>

      <h2>Para qué los usamos</h2>
      <p>Solo para gestionar tus turnos: confirmarlos, avisarte cambios, permitirte reprogramar o cancelar y contactarte si hace falta. No vendemos ni compartimos tus datos con terceros para publicidad.</p>

      <h2>Dónde se guardan</h2>
      <p>Se guardan en el sistema de turnos del local, con acceso restringido al equipo. Los emails de confirmación se envían desde nuestra casilla.</p>

      <h2>Tus derechos</h2>
      <p>Podés pedir ver, corregir o borrar tus datos cuando quieras escribiéndonos a <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. En Argentina, la Agencia de Acceso a la Información Pública es el organismo de control de la Ley 25.326 de Protección de Datos Personales.</p>

      <h2>Responsable</h2>
      <p>NG · Nico Galicia, General Paz 16, Las Higueras, Córdoba, Argentina.</p>
    </main>
  );
}
