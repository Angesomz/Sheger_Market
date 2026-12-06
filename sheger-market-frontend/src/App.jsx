import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  Navigate,
} from "react-router-dom";
import { useEffect } from "react";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import useAuth from "./hooks/useAuth";
import useCart from "./hooks/useCart";
import Home from "./pages/Home";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Sell from "./pages/Sell";
import AdminDashboard from "./pages/AdminDashboard";
import Account from "./pages/Account";
import ErrorBoundary from "./components/ErrorBoundary";
import { Icon } from "./components/MarketIcon";
import "./App.css";
import "./market.css";

function Shell() {
  const { pathname } = useLocation();
  const { user, logout, loading } = useAuth();
  const { getCartItemsCount } = useCart();
  useEffect(() => {
    window.scrollTo(0, 0);
    const titles = {
      "/": "Ethiopian farmers market",
      "/products": "Browse the market",
      "/sell": "List a product",
      "/admin": "Admin dashboard",
      "/cart": "Your basket",
      "/login": "Sign in",
      "/register": "Create an account",
    };
    document.title = (titles[pathname] || "Market") + " | Sheger Market";
  }, [pathname]);
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header>
        <div className="wrap bar">
          <Link className="brand" to="/">
            <Icon name="sprout" />
            Sheger Market<span>.</span>
          </Link>
          <nav aria-label="Main navigation">
            <NavLink end to="/">
              Home
            </NavLink>
            <NavLink to="/products">Marketplace</NavLink>
            {!user && (
              <NavLink className="mobile-join" to="/register">
                Create account
              </NavLink>
            )}
            {user?.is_staff && <NavLink to="/admin">Dashboard</NavLink>}
            {user?.user_type === "farmer" && (
              <NavLink to="/sell">Sell produce</NavLink>
            )}
          </nav>
          <div className="actions">
            {user ? (
              <>
                <div className="signed-identity">
                  <strong>{user.username}</strong>
                  <span>
                    {user.is_staff
                      ? "Admin"
                      : user.user_type === "farmer"
                        ? "Farmer"
                        : "Customer"}
                  </span>
                </div>
                <button onClick={() => logout()}>Sign out</button>
              </>
            ) : (
              <>
                <Link className="sign-in-link" to="/login">
                  Sign in
                </Link>
                <Link className="join-link" to="/register">
                  Create account
                </Link>
              </>
            )}
            <Link className="basket" to="/cart">
              <Icon name="basket" /> Basket <b>{getCartItemsCount()}</b>
            </Link>
          </div>
        </div>
      </header>
      <main id="content" tabIndex="-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<Products detail />} />
          <Route path="/sell" element={<Sell />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Account key="login" />} />
          <Route
            path="/register"
            element={<Account registerMode key="register" />}
          />
          <Route
            path="/admin"
            element={
              loading ? (
                <p className="wrap">Loading account…</p>
              ) : user?.is_staff ? (
                <AdminDashboard />
              ) : user ? (
                <section className="wrap page">
                  <h1>Staff access required</h1>
                  <p>This dashboard is available to market staff.</p>
                  <Link to="/products">Return to marketplace</Link>
                </section>
              ) : (
                <Navigate replace to="/login?from=/admin" />
              )
            }
          />
          <Route
            path="*"
            element={
              <section className="wrap page">
                <h1>Page not found</h1>
                <Link className="btn" to="/products">
                  Browse the market
                </Link>
              </section>
            }
          />
        </Routes>
      </main>
      <footer>
        <div className="wrap">
          <Link className="brand" to="/">
            <Icon name="sprout" />
            Sheger Market.
          </Link>
          <span>Ethiopian farmers market</span>
          <Link to="/products">Browse the market ↗</Link>
        </div>
      </footer>
    </>
  );
}
export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <Shell />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
