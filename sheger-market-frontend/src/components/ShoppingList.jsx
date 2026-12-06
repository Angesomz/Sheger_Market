import { useEffect, useRef, useState } from "react";
const ideas = [
  ["Tomatoes", "🍅", "Fresh produce", "tomato"],
  ["Coffee", "☕", "Coffee & tea", "coffee"],
  ["Avocados", "🥑", "Fresh produce", "avocado"],
  ["Honey", "🍯", "Pantry", "honey"],
  ["Carrots", "🥕", "Fresh produce", "carrot"],
  ["Grains", "🌾", "Pantry", "grain"],
];
const key = "sheger.shopping-list.v1";
function loadList() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data)
      ? data.filter(
          (v) =>
            v && typeof v.name === "string" && typeof v.checked === "boolean",
        )
      : [];
  } catch {
    return [];
  }
}
export default function ShoppingList() {
  const [list, setList] = useState(loadList);
  const [group, setGroup] = useState("All");
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const dialog = useRef(null);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch {
      /* Keep the list available for this session. */
    }
  }, [list]);
  function add(value) {
    const name = value.trim();
    if (!name) return;
    if (list.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
      setStatus(name + " is already on your list.");
      return;
    }
    setList((previous) => [...previous, { name, checked: false }]);
    setText("");
    setStatus(name + " added to your list.");
  }
  function remove(name) {
    setList((previous) => previous.filter((item) => item.name !== name));
    setStatus(name + " removed from your list.");
  }
  return (
    <section className="planner">
      <div className="planner-top">
        <div>
          <h2>Plan your market trip</h2>
          <p>Build a shopping list to keep on this device.</p>
        </div>
        <button
          className="list-trigger"
          onClick={() => dialog.current.showModal()}
        >
          My list <b>{list.length}</b>
        </button>
      </div>
      <div className="chip-row" aria-label="Ingredient groups">
        {["All", "Fresh produce", "Coffee & tea", "Pantry"].map((value) => (
          <button
            key={value}
            aria-pressed={group === value}
            onClick={() => setGroup(value)}
          >
            {value}
          </button>
        ))}
      </div>
      <div className="idea-grid">
        {ideas
          .filter((i) => group === "All" || i[2] === group)
          .map(([name, symbol, category, tone]) => {
            const existing = list.find(
              (i) => i.name.toLowerCase() === name.toLowerCase(),
            );
            return (
              <button
                className={"idea " + tone}
                key={name}
                aria-label={
                  (existing ? "Remove " : "Add ") +
                  name +
                  (existing ? " from" : " to") +
                  " shopping list"
                }
                aria-pressed={Boolean(existing)}
                onClick={() => (existing ? remove(existing.name) : add(name))}
              >
                <span className="idea-icon" aria-hidden="true">
                  {symbol}
                </span>
                <span className="idea-type">{category}</span>
                <strong>{name}</strong>
                <span className="add-mark" aria-hidden="true">
                  {existing ? "✓" : "+"}
                </span>
              </button>
            );
          })}
      </div>
      <p className="sr-only" role="status">
        {status}
      </p>
      <dialog
        className="list-dialog"
        ref={dialog}
        aria-labelledby="list-title"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="list-sheet">
          <div className="planner-top">
            <h2 id="list-title">My shopping list</h2>
            <button
              aria-label="Close shopping list"
              onClick={() => dialog.current.close()}
            >
              ×
            </button>
          </div>
          <p>
            {list.length
              ? list.filter((i) => i.checked).length +
                " of " +
                list.length +
                " checked off"
              : "Add an ingredient to start your list."}
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              add(text);
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength="100"
              aria-label="Ingredient name"
              placeholder="Add an ingredient"
              required
            />
            <button className="btn">Add</button>
          </form>
          <ul>
            {list.map((item) => (
              <li key={item.name}>
                <label>
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() =>
                      setList((prev) =>
                        prev.map((i) =>
                          i.name === item.name
                            ? { ...i, checked: !i.checked }
                            : i,
                        ),
                      )
                    }
                  />
                  <span>{item.name}</span>
                </label>
                <button
                  aria-label={"Remove " + item.name}
                  onClick={() => remove(item.name)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <small role="status">{status}</small>
        </div>
      </dialog>
    </section>
  );
}
