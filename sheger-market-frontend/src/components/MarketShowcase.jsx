import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import listingImageUrl from "../utils/listingImageUrl";

export default function MarketShowcase({ home = false }) {
  const [picks, setPicks] = useState([]);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    api
      .get("/api/v1/products/products/", {
        params: { status: "active", is_featured: true, in_stock: true },
        signal: controller.signal,
      })
      .then(({ data }) =>
        setPicks(
          (data.results || data).filter((p) => p.images?.length).slice(0, 4),
        ),
      )
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const pick = picks[index - 1];
  const count = 1 + picks.length;
  const image = pick
    ? listingImageUrl(
        (pick.images.find((i) => i.is_primary) || pick.images[0]).image,
      )
    : "/market/harvest.webp";
  function step(by) {
    setIndex((current) => (current + by + count) % count);
  }
  return (
    <section className="showcase" aria-label="Market highlights">
      <img
        className="showcase-img"
        key={image}
        src={image}
        alt=""
        fetchPriority="high"
      />
      <div className="showcase-body" aria-live="polite">
        <p className="showcase-kicker">
          {pick
            ? pick.category_name + " / Featured listing"
            : "Sheger Market / Ethiopia"}
        </p>
        <h1>
          {pick ? (
            pick.name
          ) : (
            <>
              The harvest
              <br />
              <em>market.</em>
            </>
          )}
        </h1>
        <p>
          {pick
            ? pick.farmer_name + " · ETB " + pick.price + " / " + pick.unit
            : "Fresh produce, highland coffee and pantry staples."}
        </p>
        {pick ? (
          <Link className="showcase-link" to={"/products/" + pick.id}>
            View listing ↗
          </Link>
        ) : home ? (
          <Link className="showcase-link" to="/products">
            Shop all products ↗
          </Link>
        ) : (
          <a className="showcase-link" href="#listings">
            Explore the stalls ↓
          </a>
        )}
      </div>
      {count > 1 && (
        <div className="showcase-controls">
          <button onClick={() => step(-1)} aria-label="Previous highlight">
            ←
          </button>
          <span>
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(count).padStart(2, "0")}
          </span>
          <button onClick={() => step(1)} aria-label="Next highlight">
            →
          </button>
        </div>
      )}
    </section>
  );
}
