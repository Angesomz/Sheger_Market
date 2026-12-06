import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import api from "../services/api";

export default function Sell() {
  const { user, loading } = useAuth();
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const controller = new AbortController();
    if (user?.user_type === "farmer") {
      setError("");
      setLoaded(false);
      api
        .get("/api/v1/products/categories/", { signal: controller.signal })
        .then(({ data }) => {
          setCategories(data);
          setLoaded(true);
        })
        .catch((e) => {
          if (!controller.signal.aborted) setError(e.message);
        });
    }
    return () => controller.abort();
  }, [user?.user_type, attempt]);
  if (loading) return <p className="wrap page">Loading account…</p>;
  if (!user) return <Navigate replace to="/login?from=/sell" />;
  if (user.user_type !== "farmer")
    return (
      <section className="form-panel">
        <h1>Farmer listings</h1>
        <p>A farmer account is required to publish produce.</p>
        <Link to="/products">Browse the market</Link>
      </section>
    );
  async function submit(e) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    fields.set("status", "active");
    fields.set("is_organic", fields.has("is_organic") ? "true" : "false");
    if (!fields.get("photo")?.size) fields.delete("photo");
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/api/v1/products/products/", fields);
      navigate("/products/" + data.id);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="form-panel">
      <h1>List a product</h1>
      <p>Set a price in birr and tell shoppers how much is available.</p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!loaded ? (
        error ? (
          <button onClick={() => setAttempt(attempt + 1)}>
            Reload categories
          </button>
        ) : (
          <p role="status">Loading categories…</p>
        )
      ) : !categories.length ? (
        <p>Ask a market administrator to add a category before publishing.</p>
      ) : (
        <form onSubmit={submit}>
          <label>
            Product name
            <input name="name" required maxLength="200" />
          </label>
          <label>
            Description
            <textarea name="description" required rows="3" />
          </label>
          <label>
            Category
            <select name="category" required defaultValue="">
              <option disabled value="">
                Choose a category
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Unit
            <select name="unit">
              {Object.entries({
                kg: "Kilogram",
                g: "Gram",
                lb: "Pound",
                piece: "Piece",
                bunch: "Bunch",
                pack: "Pack",
                liter: "Liter",
                ml: "Milliliter",
              }).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Price per unit (ETB)
            <input name="price" type="number" min="0.01" step="0.01" required />
          </label>
          <label>
            Units in stock
            <input
              name="stock_quantity"
              type="number"
              min="1"
              step="1"
              required
            />
          </label>
          <label>
            Product photo (optional)
            <input name="photo" type="file" accept="image/*" />
          </label>
          <label className="check">
            <input type="checkbox" name="is_organic" />
            Organic
          </label>
          <button className="btn" disabled={busy}>
            {busy ? "Publishing…" : "Publish listing"}
          </button>
        </form>
      )}
    </section>
  );
}
