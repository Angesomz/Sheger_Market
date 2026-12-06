import { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import api from "../services/api";

const currency = new Intl.NumberFormat("en-ET", {
  style: "currency",
  currency: "ETB",
});
const formatDate = (date) =>
  new Date(date + "T12:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
const label = (text) => text.replaceAll("_", " ");

function download(report) {
  const rows = [
    ["Sheger Market staff report"],
    ["Period start", report.start],
    ["Period end", report.end],
    ["Time zone", report.timezone],
    ["Generated at", report.generated_at],
    ["Orders placed", report.orders],
    ["Gross order value (ETB)", report.gross_order_value],
    [],
    ["Day", "Orders placed", "Gross order value (ETB)"],
    ...report.trend.map((r) => [r.day, r.orders, r.value]),
    [],
    ["Order status", "Orders"],
    ...report.statuses.map((r) => [r.status, r.count]),
    [],
    ["Top products (excluding cancelled and refunded orders)", "Units"],
    ...report.products.map((r) => [r.product_name, r.units]),
  ];
  const escape = (value) => {
    let s = String(value);
    if (/^[\s]*[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  const blob = new Blob(
    ["\uFEFF" + rows.map((row) => row.map(escape).join(",")).join("\r\n")],
    { type: "text/csv;charset=utf-8" },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "sheger-market-" + report.start + "-to-" + report.end + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [days, setDays] = useState(30);
  const [revision, refresh] = useState(0);
  const [result, setResult] = useState({});
  const [view, setView] = useState("chart");
  const [selected, setSelected] = useState(null);
  const [metric, setMetric] = useState("orders");
  useEffect(() => {
    const controller = new AbortController();
    setResult({});
    setSelected(null);
    api
      .get("/api/v1/orders/admin-report/", {
        params: { days },
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (!controller.signal.aborted) setResult({ data, days });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({ error: error.message, days });
      });
    return () => controller.abort();
  }, [days, revision]);
  const report = result.days === days ? result.data : null;
  const peak = report
    ? Math.max(1, ...report.trend.map((d) => Number(d[metric])))
    : 1;
  const day =
    report?.trend.find((d) => d.day === selected) || report?.trend.at(-1);
  return (
    <section className="admin-dash">
      <nav className="dash-nav" aria-label="Administration">
        <strong>{user.username} · Admin workspace</strong>
        <a href={(import.meta.env.VITE_API_BASE_URL || "") + "/admin/"}>
          Manage market records
        </a>
      </nav>
      <div className="dash-head">
        <div>
          <p className="dash-kicker">Sheger Market · Administration</p>
          <h1>Market overview</h1>
          <p>Orders, product demand and downloadable reports.</p>
        </div>
        <div className="dash-actions">
          <label>
            Reporting period
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
            >
              {[7, 30, 90].map((n) => (
                <option value={n} key={n}>
                  Last {n} days
                </option>
              ))}
            </select>
          </label>
          <button
            className="btn"
            disabled={!report}
            onClick={() => download(report)}
          >
            Export CSV ↓
          </button>
        </div>
      </div>
      {!report ? (
        result.error ? (
          <div className="notice" role="alert">
            {result.error}{" "}
            <button onClick={() => refresh((n) => n + 1)}>Retry</button>
          </div>
        ) : (
          <div className="notice" role="status">
            Loading report…
          </div>
        )
      ) : (
        <>
          <section className="dash-management" aria-label="Market management">
            <h2>Manage the market</h2>
            <p>The records console uses a separate staff sign-in.</p>
            <div className="management-grid">
              {report.management.map((section) => (
                <a
                  key={section.url}
                  href={(import.meta.env.VITE_API_BASE_URL || "") + section.url}
                >
                  <strong>{section.title} ↗</strong>
                  <span>{section.description}</span>
                </a>
              ))}
            </div>
            {!report.management.length && (
              <p>Your account has reporting access only.</p>
            )}
          </section>
          <div className="dash-period">
            <span>
              {formatDate(report.start)} – {formatDate(report.end)} ·{" "}
              {report.timezone}
            </span>
            <button onClick={() => refresh((n) => n + 1)}>
              Refresh report ↻
            </button>
          </div>
          <div className="dash-metrics">
            {[
              ["Orders placed", report.orders],
              ["Gross order value", currency.format(report.gross_order_value)],
              [
                "Average order value",
                report.orders
                  ? currency.format(report.gross_order_value / report.orders)
                  : "—",
              ],
            ].map(([name, value]) => (
              <div key={name}>
                <p>{name}</p>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <div className="dash-panel">
            <div className="dash-panel-head">
              <div>
                <h2>Daily activity</h2>
                <p>
                  Gross value includes all orders at placement, including tax
                  and delivery.
                </p>
              </div>
              <div className="dash-switch">
                {["chart", "table"].map((v) => (
                  <button
                    key={v}
                    aria-pressed={view === v}
                    onClick={() => setView(v)}
                  >
                    {v === "chart" ? "Chart" : "Table"}
                  </button>
                ))}
              </div>
            </div>
            {view === "table" ? (
              <div className="dash-scroll">
                <table>
                  <caption className="sr-only">
                    Daily orders and gross order value
                  </caption>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Orders</th>
                      <th>Gross value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.trend.map((d) => (
                      <tr key={d.day}>
                        <td>{formatDate(d.day)}</td>
                        <td>{d.orders}</td>
                        <td>{currency.format(d.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <>
                <label className="dash-measure">
                  Chart measure{" "}
                  <select
                    value={metric}
                    onChange={(e) => setMetric(e.target.value)}
                  >
                    <option value="orders">Orders placed</option>
                    <option value="value">Gross order value</option>
                  </select>
                </label>
                {report.orders ? (
                  <>
                    <div
                      className="dash-bars"
                      role="img"
                      aria-label={
                        "Daily " +
                        (metric === "orders"
                          ? "order counts"
                          : "gross order values") +
                        ". Use the day selector below for exact figures."
                      }
                    >
                      {report.trend.map((d) => (
                        <span
                          key={d.day}
                          className={day.day === d.day ? "chosen" : ""}
                          onMouseEnter={() => setSelected(d.day)}
                          style={{
                            height:
                              Math.max(2, (100 * Number(d[metric])) / peak) +
                              "%",
                          }}
                        />
                      ))}
                    </div>
                    <div className="dash-readout">
                      <label>
                        Inspect day{" "}
                        <select
                          value={day.day}
                          onChange={(e) => setSelected(e.target.value)}
                        >
                          {report.trend.map((d) => (
                            <option key={d.day} value={d.day}>
                              {formatDate(d.day)}
                            </option>
                          ))}
                        </select>
                      </label>
                      <strong>
                        {day.orders} orders · {currency.format(day.value)}
                      </strong>
                    </div>
                  </>
                ) : (
                  <p className="dash-empty">
                    No orders were placed in this period.
                  </p>
                )}
              </>
            )}
          </div>
          <div className="dash-detail">
            <section className="dash-panel">
              <h2>Order status</h2>
              {report.statuses.length ? (
                report.statuses.map((r) => (
                  <div className="dash-row" key={r.status}>
                    <span>{label(r.status)}</span>
                    <b>{r.count}</b>
                  </div>
                ))
              ) : (
                <p className="dash-empty">No order statuses to report.</p>
              )}
            </section>
            <section className="dash-panel">
              <h2>Top products</h2>
              <p>By units ordered, excluding cancelled and refunded orders.</p>
              {report.products.length ? (
                report.products.map((r) => (
                  <div
                    className="dash-row"
                    key={r.product_id + "-" + r.product_name}
                  >
                    <span>{r.product_name}</span>
                    <b>{r.units} units</b>
                  </div>
                ))
              ) : (
                <p className="dash-empty">
                  No qualifying products in this period.
                </p>
              )}
            </section>
          </div>
          <section className="dash-panel">
            <h2>Your recent admin changes</h2>
            {report.recent_changes.length ? (
              report.recent_changes.map((entry, index) => (
                <div className="dash-row" key={index}>
                  <span>
                    {entry.action} · {entry.record}
                  </span>
                  <time dateTime={entry.time}>
                    {new Date(entry.time).toLocaleString()}
                  </time>
                </div>
              ))
            ) : (
              <p>No record changes logged for {user.username} yet.</p>
            )}
          </section>
        </>
      )}
    </section>
  );
}
