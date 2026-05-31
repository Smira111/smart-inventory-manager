import { useState, useEffect } from "react";
import { getCategories } from "../services/api";

const UNITS = ["pcs", "kg", "g", "L", "mL", "pack", "dozen", "bottle", "box", "bag"];

export default function ItemForm({ initial = {}, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({
    name:        "",
    category:    "General",
    quantity:    0,
    unit:        "pcs",
    min_stock:   1,
    expiry_date: "",
    price:       0,
    notes:       "",
    ...initial,
  });
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    getCategories().then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form className="item-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="form-group full-width">
          <label>Item Name *</label>
          <input
            type="text" required placeholder="e.g. Amul Milk"
            value={form.name} onChange={set("name")}
          />
        </div>

        <div className="form-group">
          <label>Category</label>
          <select value={form.category} onChange={set("category")}>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label>Unit</label>
          <select value={form.unit} onChange={set("unit")}>
            {UNITS.map((u) => <option key={u}>{u}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label>Current Quantity</label>
          <input
            type="number" min="0" step="0.1"
            value={form.quantity} onChange={set("quantity")}
          />
        </div>

        <div className="form-group">
          <label>Min Stock Level</label>
          <input
            type="number" min="0" step="0.1"
            value={form.min_stock} onChange={set("min_stock")}
          />
        </div>

        <div className="form-group">
          <label>Expiry Date</label>
          <input
            type="date"
            value={form.expiry_date || ""}
            onChange={set("expiry_date")}
          />
        </div>

        <div className="form-group">
          <label>Price (₹)</label>
          <input
            type="number" min="0" step="0.01"
            value={form.price} onChange={set("price")}
          />
        </div>

        <div className="form-group full-width">
          <label>Notes</label>
          <textarea
            rows={2} placeholder="Any extra notes..."
            value={form.notes} onChange={set("notes")}
          />
        </div>
      </div>

      <div className="form-actions">
        {onCancel && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Saving…" : initial.id ? "Update Item" : "Add Item"}
        </button>
      </div>
    </form>
  );
}
