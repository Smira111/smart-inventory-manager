import { useState, useEffect } from "react";
import {
  getShopping, generateShopping, addShopping,
  checkShopping, deleteShopping, clearChecked,
} from "../services/api";

export default function Shopping() {
  const [list,    setList]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy,    setBusy]    = useState(false);
  const [custom,  setCustom]  = useState({ name: "", quantity: 1, unit: "pcs" });
  const [msg,     setMsg]     = useState("");

  const load = async () => {
    setLoading(true);
    try { const r = await getShopping(); setList(r.data); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const showMsg = (m) => { setMsg(m); setTimeout(() => setMsg(""), 3000); };

  const handleGenerate = async () => {
    setBusy(true);
    try {
      const r = await generateShopping();
      showMsg(r.data.message);
      await load();
    } catch { showMsg("Failed to generate list"); }
    finally { setBusy(false); }
  };

  const handleCheck = async (id, checked) => {
    await checkShopping(id, { checked });
    setList((p) => p.map((i) => (i.id === id ? { ...i, checked: checked ? 1 : 0 } : i)));
  };

  const handleDelete = async (id) => {
    await deleteShopping(id);
    setList((p) => p.filter((i) => i.id !== id));
  };

  const handleClearChecked = async () => {
    await clearChecked();
    setList((p) => p.filter((i) => !i.checked));
  };

  const handleAddCustom = async (e) => {
    e.preventDefault();
    if (!custom.name.trim()) return;
    try {
      await addShopping({ custom_name: custom.name, quantity: custom.quantity, unit: custom.unit });
      setCustom({ name: "", quantity: 1, unit: "pcs" });
      await load();
    } catch { showMsg("Failed to add item"); }
  };

  const pending = list.filter((i) => !i.checked);
  const done    = list.filter((i) => i.checked);

  return (
    <div className="page">
      <div className="page-header">
        <h1>🛒 Shopping List</h1>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="btn-primary" onClick={handleGenerate} disabled={busy}>
            {busy ? "Generating…" : "⚡ Auto-Generate from Low Stock"}
          </button>
          {done.length > 0 && (
            <button className="btn-secondary" onClick={handleClearChecked}>
              🗑️ Clear Checked
            </button>
          )}
        </div>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      {/* Add custom item */}
      <div className="section-card">
        <h2>Add Custom Item</h2>
        <form className="custom-item-form" onSubmit={handleAddCustom}>
          <input
            type="text" placeholder="Item name…" required
            value={custom.name}
            onChange={(e) => setCustom((p) => ({ ...p, name: e.target.value }))}
          />
          <input
            type="number" min="0.1" step="0.1"
            value={custom.quantity}
            onChange={(e) => setCustom((p) => ({ ...p, quantity: e.target.value }))}
          />
          <select
            value={custom.unit}
            onChange={(e) => setCustom((p) => ({ ...p, unit: e.target.value }))}
          >
            {["pcs","kg","g","L","mL","pack","dozen","bottle","box","bag"].map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
          <button type="submit" className="btn-primary">Add</button>
        </form>
      </div>

      {loading ? (
        <div className="page-loading">Loading…</div>
      ) : (
        <>
          {/* Pending Items */}
          <div className="section-card">
            <h2>📋 To Buy ({pending.length})</h2>
            {pending.length === 0 ? (
              <p className="empty-msg">Nothing to buy — click Auto-Generate to fill from low-stock items.</p>
            ) : (
              <ul className="shopping-list">
                {pending.map((i) => (
                  <li key={i.id} className="shopping-item">
                    <input
                      type="checkbox" checked={false}
                      onChange={() => handleCheck(i.id, true)}
                    />
                    <span className="shop-name">{i.item_name || i.custom_name}</span>
                    <span className="shop-qty">{i.quantity} {i.unit}</span>
                    {i.source !== "manual" && (
                      <span className="shop-source">{i.source}</span>
                    )}
                    <button className="btn-icon" onClick={() => handleDelete(i.id)}>✕</button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Done Items */}
          {done.length > 0 && (
            <div className="section-card">
              <h2>✅ Done ({done.length})</h2>
              <ul className="shopping-list shopping-done">
                {done.map((i) => (
                  <li key={i.id} className="shopping-item checked">
                    <input
                      type="checkbox" checked
                      onChange={() => handleCheck(i.id, false)}
                    />
                    <span className="shop-name">{i.item_name || i.custom_name}</span>
                    <span className="shop-qty">{i.quantity} {i.unit}</span>
                    <button className="btn-icon" onClick={() => handleDelete(i.id)}>✕</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
