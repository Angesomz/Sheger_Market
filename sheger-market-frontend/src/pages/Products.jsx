import MarketShowcase from "../components/MarketShowcase";
import listingImageUrl from "../utils/listingImageUrl";
import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import api from "../services/api";
import ShoppingList from "../components/ShoppingList";
import useAuth from "../hooks/useAuth";
import useCart from "../hooks/useCart";
import { Icon } from "../components/MarketIcon";

export const money = (value) =>
  new Intl.NumberFormat("en-ET", { style: "currency", currency: "ETB" }).format(
    value,
  );
function Photo({ product }) {
  const [failed, setFailed] = useState(false);
  const image =
    product.images?.find((item) => item.is_primary) || product.images?.[0];
  return (
    <div className="photo">
      {image && !failed ? (
        <img
          src={listingImageUrl(image.image)}
          alt={image.alt_text || product.name}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <Icon name="sprout" />
      )}
    </div>
  );
}
function Buy({ product }) {
  const { items, addToCart } = useCart();
  const quantity = items.find((item) => item.id === product.id)?.quantity || 0;
  const limit = Math.min(
    product.stock_quantity,
    product.max_order_quantity ?? Infinity,
  );
  const disabled =
    !product.is_available ||
    limit < (product.min_order_quantity || 1) ||
    quantity >= limit;
  return (
    <div className="buy">
      <button
        className="btn"
        disabled={disabled}
        onClick={() => addToCart(product)}
      >
        {!product.is_available
          ? "Unavailable"
          : quantity >= limit
            ? "Limit reached"
            : "Add to basket"}
      </button>
      {quantity > 0 && (
        <Link aria-live="polite" to="/cart">
          {quantity} in basket
        </Link>
      )}
    </div>
  );
}
export default function Products({ detail = false }) {
  const { id } = useParams();
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [state, setState] = useState({ loading: true });
  const [attempt, retry] = useState(0);
  const query = params.get("q") || "";
  const category = params.get("category") || "";
  const [departments, setDepartments] = useState([]);
  useEffect(() => {
    const controller = new AbortController();
    if (!detail)
      api
        .get("/api/v1/products/categories/", { signal: controller.signal })
        .then(({ data }) =>
          setDepartments(
            data.filter((department) => department.product_count > 0),
          ),
        )
        .catch(() => {});
    return () => controller.abort();
  }, [detail]);
  const organic = params.get("organic") === "1";
  const inStock = params.get("available") === "1";
  const featured = params.get("featured") === "1";
  const maxPrice = params.get("max_price") || "";
  const rating = params.get("min_rating") || "";
  const sort = params.get("sort") || "-created_at";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const filtered = Boolean(
    query || category || organic || inStock || featured || maxPrice || rating,
  );
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const [draft, setDraft] = useState(query);
  useEffect(() => {
    clearTimeout(timer.current);
    setDraft(query);
  }, [query]);
  useEffect(() => {
    const controller = new AbortController();
    setState({ loading: true });
    const url =
      "/api/v1/products/products/" +
      (detail ? encodeURIComponent(id) + "/" : "");
    api
      .get(url, {
        signal: controller.signal,
        params: detail
          ? {}
          : {
              search: query,
              category: category || undefined,
              ordering: sort,
              page,
              status: "active",
              is_organic: organic || undefined,
              in_stock: inStock || undefined,
              is_featured: featured || undefined,
              max_price: maxPrice || undefined,
              min_rating: rating || undefined,
            },
      })
      .then(({ data }) => {
        if (!controller.signal.aborted) setState({ data });
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          setState({
            error:
              e.response?.status === 404
                ? "This listing or page is no longer available."
                : "We couldn’t load the market. Please try again.",
          });
      });
    return () => controller.abort();
  }, [
    detail,
    id,
    query,
    category,
    sort,
    page,
    attempt,
    organic,
    inStock,
    featured,
    maxPrice,
    rating,
  ]);
  function filter(key, value) {
    const next = new URLSearchParams(params);
    if (key !== "page") next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    clearTimeout(timer.current);
    if (key !== "q" && draft.trim() !== query) {
      if (draft.trim()) next.set("q", draft.trim());
      else next.delete("q");
    }
    setParams(next);
  }
  const data = state.data;
  const products = Array.isArray(data) ? data : data?.results || [];
  return (
    <section className={detail ? "wrap page" : "wrap market-page"}>
      {detail && (
        <Link className="back" to="/products">
          ← Marketplace
        </Link>
      )}
      {!detail && (
        <>
          <MarketShowcase />
          <nav className="departments" aria-label="Filter by department">
            <button
              aria-pressed={!category}
              onClick={() => filter("category", "")}
            >
              All products
            </button>
            {departments.map((c) => (
              <button
                key={c.id}
                aria-pressed={category === String(c.id)}
                onClick={() => filter("category", String(c.id))}
              >
                {c.name}
              </button>
            ))}
          </nav>
          <div className="market-tools">
            <div className="filters">
              <form
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  clearTimeout(timer.current);
                  filter("q", draft.trim());
                }}
              >
                <Icon name="search" />
                <input
                  aria-label="Search products"
                  type="search"
                  placeholder="Search the market"
                  value={draft}
                  onChange={(e) => {
                    const term = e.target.value;
                    setDraft(term);
                    clearTimeout(timer.current);
                    timer.current = setTimeout(
                      () =>
                        setParams(
                          (current) => {
                            const next = new URLSearchParams(current);
                            next.delete("page");
                            if (term.trim()) next.set("q", term.trim());
                            else next.delete("q");
                            return next;
                          },
                          { replace: true },
                        ),
                      300,
                    );
                  }}
                />
                <button>Search</button>
              </form>
              <label>
                Sort by{" "}
                <select
                  value={sort}
                  onChange={(e) => filter("sort", e.target.value)}
                >
                  <option value="-created_at">Newest first</option>
                  <option value="price">Lowest price</option>
                  <option value="-price">Highest price</option>
                </select>
              </label>
            </div>
            <details className="options">
              <summary>Filter products</summary>
              <div className="option-fields">
                {[
                  ["organic", "Organic", organic],
                  ["available", "In stock", inStock],
                  ["featured", "Featured", featured],
                ].map(([key, label, checked]) => (
                  <label key={key}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => filter(key, e.target.checked ? "1" : "")}
                    />
                    {label}
                  </label>
                ))}
                <label>
                  Maximum price (ETB)
                  <input
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(e) => {
                      if (
                        e.target.validity.valid &&
                        e.target.value !== maxPrice
                      )
                        filter("max_price", e.target.value);
                    }}
                  />
                </label>
                <label>
                  Minimum rating
                  <select
                    value={rating}
                    onChange={(e) => filter("min_rating", e.target.value)}
                  >
                    <option value="">Any</option>
                    <option value="3">3 stars</option>
                    <option value="4">4 stars</option>
                    <option value="5">5 stars</option>
                  </select>
                </label>
                {(organic || inStock || featured || maxPrice || rating) && (
                  <button
                    onClick={() => {
                      const next = new URLSearchParams(params);
                      for (const key of [
                        "organic",
                        "available",
                        "featured",
                        "max_price",
                        "min_rating",
                        "page",
                      ])
                        next.delete(key);
                      setParams(next);
                    }}
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </details>
          </div>
        </>
      )}
      {!detail && (
        <div className="catalog-title" id="listings">
          <h2 className="live-title">
            {departments.find((c) => String(c.id) === category)?.name ||
              "Shop the stalls"}
          </h2>
          {filtered && (
            <button
              onClick={() => {
                clearTimeout(timer.current);
                setDraft("");
                setParams({});
              }}
            >
              Clear all filters ×
            </button>
          )}
        </div>
      )}
      {state.loading ? (
        <p className="notice" role="status">
          Loading {detail ? "listing" : "products"}…
        </p>
      ) : state.error ? (
        <div className="notice" role="alert">
          <p>{state.error}</p>
          <button onClick={() => retry(attempt + 1)}>Try again</button>
        </div>
      ) : detail ? (
        <div className="detail">
          <Photo key={data.id} product={data} />
          <div>
            <p className="eyebrow">{data.category_name}</p>
            <h1>{data.name}</h1>
            <p>{data.farmer_name}</p>
            <p className="price">
              {money(data.price)} / {data.unit}
            </p>
            <p>{data.description}</p>
            <Buy product={data} />
          </div>
        </div>
      ) : (
        <>
          {products.length > 0 && (
            <p className="count">
              {data?.count ?? products.length} products
              {query && (
                <>
                  {" "}
                  matching “{query}” ·{" "}
                  <button onClick={() => filter("q", "")}>Clear search</button>
                </>
              )}
            </p>
          )}
          {products.length ? (
            <div className="grid">
              {products.map((p) => (
                <article key={p.id}>
                  <Link to={"/products/" + p.id}>
                    <Photo product={p} />
                    {p.is_organic && (
                      <span className="organic-tag">Organic</span>
                    )}
                    <small>{p.category_name}</small>
                    <h2>{p.name}</h2>
                  </Link>
                  <p>{p.farmer_name}</p>
                  <strong>
                    {money(p.price)} / {p.unit}
                  </strong>
                  <Buy product={p} />
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-market">
              <span className="empty-icon">
                <Icon name="sprout" />
              </span>
              <div>
                <h2>{filtered ? "No matching products" : "No listings yet"}</h2>
                <p>
                  {filtered
                    ? "Try a different search or reset your filters."
                    : "Growers can publish their first products here."}
                </p>
              </div>
              {filtered ? (
                <button
                  onClick={() => {
                    clearTimeout(timer.current);
                    setDraft("");
                    setParams({});
                  }}
                >
                  Clear filters
                </button>
              ) : !user || user.user_type === "farmer" ? (
                <Link to={user ? "/sell" : "/register?from=/sell"}>
                  List produce ↗
                </Link>
              ) : null}
            </div>
          )}
          {(data?.previous || data?.next) && (
            <div className="pagination">
              <button
                disabled={!data.previous}
                onClick={() => filter("page", page - 1)}
              >
                Previous
              </button>
              <span>Page {page}</span>
              <button
                disabled={!data.next}
                onClick={() => filter("page", page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
      {!detail && <ShoppingList />}
    </section>
  );
}
