import "./Home.css";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import { buildThumbs } from "../../utils/thumbs";

import { usePublicData } from "../../hooks/usePublicData";
import NGLoader from "../../components/common/NGLoader";
import HeroSection from "../../components/public/sections/HeroSection";
import ServicesSection from "../../components/public/sections/ServicesSection";
import TeamSection from "../../components/public/sections/TeamSection";
import ReviewsSection from "../../components/public/sections/ReviewsSection";
import VisitSection from "../../components/public/sections/VisitSection";
import ContactSection from "../../components/public/sections/ContactSection";

const pickBusiness = (d) => d?.business ?? null;
const pickServices = (d) => (Array.isArray(d?.services) ? d.services : []);
const pickStaff = (d) => (Array.isArray(d?.staff) ? d.staff : []);

function Section({ id, title, sub, children }) {
  return (
    <section className="hSec" id={id}>
      <div className="hHead">
        <h2>{title}</h2>
        {sub ? <p className="hSub">{sub}</p> : null}
      </div>
      {children}
    </section>
  );
}

function Loaded({ state, cap, msgs, children }) {
  if (state.data && (!Array.isArray(state.data) || state.data.length)) {
    return <div className="nglReveal">{children(state.data)}</div>;
  }
  if (state.failed) return <NGLoader cap={cap} failed onRetry={state.retry} />;
  if (state.loading) return <NGLoader cap={cap} msgs={msgs} />;
  return children(state.data || []);
}

export default function Home() {
  const business = usePublicData("business", "/public/business", pickBusiness, { retryIfEmpty: false });
  const services = usePublicData("services", "/public/services", pickServices);
  const staff = usePublicData("staff", "/public/staff", pickStaff);

  // Deja listas las miniaturas del equipo para la página de reserva.
  useEffect(() => {
    if (staff.data?.length) buildThumbs(staff.data);
  }, [staff.data]);

  return (
    <div className="home">
      <HeroSection business={business.data} />

      <Section id="servicios" title="Servicios">
        <Loaded state={services} cap="Servicios" msgs={["Afilando las tijeras", "Preparando la carta", "Ya casi está"]}>
          {(list) => <ServicesSection services={list} />}
        </Loaded>
      </Section>

      <div className="casa">
        <div className="casaPic">
          <img src="/la-casa.jpg" alt="Nico compartiendo un mate en el local" loading="lazy" />
        </div>
        <div className="casaTxt">
          <h2>Confianza, estilo y pasión en cada corte.</h2>
          <p>Un lugar pensado para que vengas, te sientas cómodo y salgas con el corte que querías. Sin apuro, con buen trato.</p>
          <Link to="/reservar" className="ngBtn ghost">Reservar turno</Link>
        </div>
      </div>

      <Section id="equipo" title="Equipo" sub="Quién te atiende">
        <Loaded state={staff} cap="Equipo" msgs={["Llamando al equipo", "Acomodando las sillas", "Ya casi está"]}>
          {(list) => <TeamSection staff={list} />}
        </Loaded>
      </Section>

      <Section id="resenas" title="Reseñas">
        <ReviewsSection />
      </Section>

      <Section id="visitas" title="Visitas">
        <VisitSection business={business.data} />
      </Section>

      <Section id="contacto" title="Contacto">
        <ContactSection />
      </Section>
    </div>
  );
}
