import MarketShowcase from "../components/MarketShowcase";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "../components/MarketIcon";

const ingredients = [
  ["Tomatoes", "tomato", "tomato", "clay"],
  ["Grains", "wheat", "grain", "gold"],
  ["Coffee", "coffee", "coffee", "sage"],
  ["Honey", "honey", "honey", "rose"],
];

export default function Home() {
  const navigate = useNavigate();
  return (
    <div className="wrap home">
      <MarketShowcase home />
      <div className="home-discover">
        <h2>What’s on your list?</h2>{" "}
        <form
          className="home-search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            const term = new FormData(event.currentTarget).get("term").trim();
            navigate(
              "/products" + (term ? "?q=" + encodeURIComponent(term) : ""),
            );
          }}
        >
          <Icon name="search" />
          <input
            type="search"
            name="term"
            aria-label="Search the marketplace"
            placeholder="Try coffee or tomatoes"
          />
          <button className="btn">
            Explore <Icon name="arrow" />
          </button>
        </form>
      </div>
      <section className="ingredients">
        <div className="section-title">
          <h2>Explore the market</h2>
          <Link to="/products">
            View all products <Icon name="arrow" />
          </Link>
        </div>
        <div className="tiles">
          {ingredients.map(([name, icon, q, color]) => (
            <Link
              className={"tile " + color}
              key={name}
              to={"/products?q=" + q}
            >
              <Icon name={icon} />
              <span>{name}</span>
              <small aria-hidden="true">↗</small>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
