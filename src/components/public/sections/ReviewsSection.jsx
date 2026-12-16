import "./ReviewsSection.css";
import { REVIEWS, GOOGLE_REVIEW_URL } from "../../../config/site";

const stars = (n) => "★★★★★".slice(0, Math.round(n));

export default function ReviewsSection() {
  return (
    <div className="rev">
      <div className="revRating">
        <div className="revNum">{REVIEWS.rating.toFixed(1).replace(".", ",")}</div>
        <div>
          <div className="revStars">{stars(REVIEWS.rating)}</div>
          <small>{REVIEWS.count} reseñas en Google</small>
        </div>
      </div>
      <div className="revGrid">
        {REVIEWS.items.map((r, i) => (
          <div key={i} className="revItem">
            <div className="revStars sm">★★★★★</div>
            <p>“{r.text}”</p>
            <small>{r.author} · Google</small>
          </div>
        ))}
      </div>
      <a className="ngBtn revCta" href={GOOGLE_REVIEW_URL} target="_blank" rel="noreferrer">
        Dejá tu reseña
      </a>
    </div>
  );
}
