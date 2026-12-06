import { useState } from "react";
import { Link } from "react-router-dom";
import useCart from "../hooks/useCart";
import useAuth from "../hooks/useAuth";
import api from "../services/api";
import { money } from "./Products";

export default function Cart() {
  const { items, updateQuantity, removeFromCart, clearCart, getCartTotal } =
    useCart();
  const { user, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);
  const subtotal = getCartTotal();
  const tax = Math.round(subtotal * 15) / 100;
  async function checkout(e) {
    e.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/api/v1/orders/checkout/", {
        ...fields,
        payment_method: "cash_on_delivery",
        items: items.map((p) => ({ product_id: p.id, quantity: p.quantity })),
      });
      setReceipt(data);
      clearCart();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="wrap page">
      <Link className="back" to="/products">
        ← Marketplace
      </Link>
      <h1>Your basket</h1>
      {receipt ? (
        <div className="notice" role="status">
          <h2>Order received</h2>
          <p>
            Order {receipt.order_number} · {money(receipt.total_amount)} payable
            on delivery.
          </p>
          <Link to="/products">Continue shopping</Link>
        </div>
      ) : items.length === 0 ? (
        <div className="notice">
          <h2>Your basket is empty</h2>
          <p>Choose something from the market to get started.</p>
          <Link className="btn" to="/products">
            Browse the market
          </Link>
        </div>
      ) : (
        <div className="checkout">
          <div>
            {items.map((p) => (
              <div className="line" key={p.id}>
                <div>
                  <Link to={"/products/" + p.id}>
                    <strong>{p.name}</strong>
                  </Link>
                  <p>
                    {money(p.price)} / {p.unit}
                  </p>
                </div>
                <div className="step">
                  <button
                    aria-label={"Decrease " + p.name}
                    disabled={busy || p.quantity <= (p.min_order_quantity || 1)}
                    onClick={() => updateQuantity(p.id, p.quantity - 1)}
                  >
                    −
                  </button>
                  {p.quantity}
                  <button
                    aria-label={"Increase " + p.name}
                    disabled={
                      busy ||
                      p.quantity >=
                        Math.min(
                          p.stock_quantity,
                          p.max_order_quantity ?? Infinity,
                        )
                    }
                    onClick={() => updateQuantity(p.id, p.quantity + 1)}
                  >
                    +
                  </button>
                </div>
                <button disabled={busy} onClick={() => removeFromCart(p.id)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
          <aside>
            <h2>Order summary</h2>
            {[
              ["Subtotal", subtotal],
              ["Delivery", 50],
              ["Tax (15%)", tax],
              ["Total", subtotal + tax + 50],
            ].map(([label, value]) => (
              <div className="amount" key={label}>
                <span>{label}</span>
                <strong>{money(value)}</strong>
              </div>
            ))}
            {loading ? (
              <p>Loading account…</p>
            ) : !user ? (
              <Link className="btn" to="/login?from=/cart">
                Sign in to check out
              </Link>
            ) : user.user_type !== "customer" ? (
              <p>A customer account is required to place an order.</p>
            ) : (
              <form onSubmit={checkout}>
                <label>
                  Delivery address
                  <input
                    name="delivery_address"
                    autoComplete="street-address"
                    required
                  />
                </label>
                <label>
                  City
                  <input
                    name="delivery_city"
                    defaultValue="Addis Ababa"
                    required
                  />
                </label>
                {error && (
                  <p className="error" role="alert">
                    {error}
                  </p>
                )}
                <button className="btn" disabled={busy}>
                  {busy ? "Placing order…" : "Place order · pay on delivery"}
                </button>
              </form>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}
