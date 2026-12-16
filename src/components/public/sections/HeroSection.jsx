import "./HeroSection.css";
import { Link } from "react-router-dom";

export default function HeroSection({ business }) {
  const hero = business?.brand?.heroImageUrl || "/Hero.jpeg";

  return (
    <section className="hero" id="inicio">
      <img className="heroImg" src={hero} alt="Local de Nico Galicia" fetchPriority="high" />
      <div className="heroShade" />
      <div className="heroTxt">
        <div className="heroEy1">Nico Galicia</div>
        <div className="heroEy2">Mens hair stylist · Las Higueras</div>
        <h1 className="heroBig">
          Tu estilo.
          <br />
          <i>Sin vueltas.</i>
        </h1>
        <div className="heroTag">Corte · Barba · Color</div>
        <Link className="ngBtn heroCta" to="/reservar">
          Reservar turno &nbsp;→
        </Link>
      </div>
    </section>
  );
}
