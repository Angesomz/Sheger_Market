import { useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import useAuth from "../hooks/useAuth";

const identity = [
  ["first_name", "First name", "given-name"],
  ["last_name", "Last name", "family-name"],
  ["email", "Email address", "email", "email"],
  ["phone_number", "Phone number", "tel", "tel"],
];
export default function Account({ registerMode = false }) {
  const { login, register } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [role, setRole] = useState(
    params.get("from") === "/sell" ? "farmer" : "customer",
  );
  const [visible, show] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const lock = useRef(false);
  const from = ["/cart", "/admin", "/products", "/sell"].includes(
    params.get("from"),
  )
    ? params.get("from")
    : null;
  async function submit(e) {
    e.preventDefault();
    if (lock.current) return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    data.username = data.username.trim();
    const fields = {};
    if (registerMode) {
      data.phone_number = data.phone_number
        .replace(/[\s()-]/g, "")
        .replace(/^251/, "+251");
      if (!/^(\+251|0)[1-9]\d{8}$/.test(data.phone_number))
        fields.phone_number = "Use 0911 234 567 or +251 911 234 567.";
      if (data.password.length < 8 || /^\d+$/.test(data.password))
        fields.password =
          "Use at least 8 characters and include a letter or symbol.";
      if (data.password !== data.password2)
        fields.password2 = "Enter the same password in both fields.";
    }
    setErrors(fields);
    setMessage("");
    if (Object.keys(fields).length) {
      form.elements.namedItem(Object.keys(fields)[0])?.focus();
      return;
    }
    lock.current = true;
    setBusy(true);
    try {
      const result = registerMode ? await register(data) : await login(data);
      if (result.success) {
        navigate(
          from ||
            (result.data?.user?.is_staff
              ? "/admin"
              : registerMode && role === "farmer"
                ? "/sell"
                : "/products"),
          { replace: true },
        );
        return;
      }
      const issues = result.fields || {};
      const entries = Object.entries(issues).filter(([key]) =>
        form.elements.namedItem(key),
      );
      setErrors(
        Object.fromEntries(
          entries.map(([key, v]) => [
            key,
            Array.isArray(v) ? v.join(" ") : String(v),
          ]),
        ),
      );
      if (entries.length) form.elements.namedItem(entries[0][0]).focus();
      else setMessage(result.error);
    } catch (error) {
      setMessage(error.message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const fields = [
    ...(registerMode ? identity : []),
    ["username", "Username", "username"],
    [
      "password",
      "Password",
      registerMode ? "new-password" : "current-password",
      "password",
    ],
    ...(registerMode
      ? [["password2", "Confirm password", "new-password", "password"]]
      : []),
  ];
  return (
    <section className="account-layout wrap">
      <div className="account-art">
        <div>
          <p>Sheger Market</p>
          <h2>
            {registerMode ? "Your place in the market." : "Back to the market."}
          </h2>
        </div>
      </div>
      <div className="account-body">
        <h1>{registerMode ? "Create an account" : "Welcome back"}</h1>
        <p>
          {registerMode
            ? "Shop from local growers or open your own stall."
            : "Sign in to continue shopping."}
        </p>
        <form onSubmit={submit}>
          {registerMode && (
            <fieldset className="roles">
              <legend>I’m here to</legend>
              {[
                ["customer", "Shop produce"],
                ["farmer", "Sell produce"],
              ].map(([id, label]) => (
                <label key={id}>
                  <input
                    type="radio"
                    name="user_type"
                    value={id}
                    checked={role === id}
                    onChange={() => setRole(id)}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </fieldset>
          )}
          <div className="account-fields">
            {fields.map(([name, label, auto, type = "text"]) => (
              <div
                className={"field " + (name.endsWith("_name") ? "half" : "")}
                key={name}
              >
                <label htmlFor={name}>{label}</label>
                <input
                  id={name}
                  name={name}
                  type={type === "password" && visible ? "text" : type}
                  autoComplete={auto}
                  placeholder={
                    name === "phone_number" ? "0911 234 567" : undefined
                  }
                  required
                  aria-invalid={Boolean(errors[name])}
                  aria-describedby={
                    errors[name]
                      ? name + "-error"
                      : registerMode && name === "password"
                        ? "password-hint"
                        : undefined
                  }
                  onChange={() => {
                    if (errors[name])
                      setErrors((prior) => ({ ...prior, [name]: "" }));
                  }}
                />
                {errors[name] ? (
                  <small
                    id={name + "-error"}
                    className="field-error"
                    role="alert"
                  >
                    {errors[name]}
                  </small>
                ) : registerMode && name === "password" ? (
                  <small id="password-hint">
                    At least 8 characters. Include a letter or symbol.
                  </small>
                ) : null}
              </div>
            ))}
          </div>
          <label className="reveal">
            <input
              type="checkbox"
              checked={visible}
              onChange={(e) => show(e.target.checked)}
            />
            Show password{registerMode ? "s" : ""}
          </label>
          {message && (
            <p role="alert" className="error">
              {message}
            </p>
          )}
          <button className="btn" disabled={busy}>
            {busy
              ? "Please wait…"
              : registerMode
                ? "Create account"
                : "Sign in"}
          </button>
        </form>
        <Link
          to={
            (registerMode ? "/login" : "/register") +
            (from ? "?from=" + encodeURIComponent(from) : "")
          }
        >
          {registerMode
            ? "Already registered? Sign in"
            : "New to Sheger? Create an account"}
        </Link>
      </div>
    </section>
  );
}
