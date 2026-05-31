import { useState } from "react";
import { deleteItem, patchQuantity } from "../services/api";

export default function ItemCard({ item, onUpdate, onDelete, onEdit }) {
  const [loading, setLoading] = useState(false);

  const isLowStock = item.quantity <= item.min_stock;
  const isExpired  = item.expiry_date && new Date(item.expiry_date) < new Date();
  const isExpiring = item.expiry_date && !isExpired &&
    (new Date(item.expiry_date) - new Date()) / (1000 * 60 * 60 * 24) <= 7;

  const daysLeft = item.expiry_date
    ? Math.ceil((new Date(item.expiry_date) - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  const handleQty = async (delta) => {
    setLoading(true);
    try {
      const r = await patchQuantity(item.id, { delta });
      onUpdate(r.data);
    } catch (e) {
      alert("Failed to update quantity");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    try {
      await deleteItem(item.id);
      onDelete(item.id);
    } catch { alert("Failed to delete item"); }
  };

  let statusClass = "status-ok";
  if (isExpired)       statusClass = "status-expired";
  else if (isExpiring) statusClass = "status-expiring";
  else if (isLowStock) statusClass = "status-low";

  return (
    <div className={`item-card ${statusClass}`}>
      <div className="item-header">
        <div>
          <h3 className="item-name">{item.name}</h3>
          <span className="item-category">{item.category}</span>
        </div>
        <div className="item-badges">
          {isLowStock && <span className="badge badge-low">Low Stock</span>}
          {isExpired   && <span className="badge badge-expired">Expired</span>}
          {isExpiring  && !isExpired && <span className="badge badge-expiring">Expiring</span>}
        </div>
      </div>

      <div className="item-qty-row">
        <button
          className="qty-btn"
          onClick={() => handleQty(-1)}
          disabled={loading || item.quantity <= 0}
        >−</button>
        <span className="qty-value">
          {item.quantity} <small>{item.unit}</small>
        </span>
        <button
          className="qty-btn"
          onClick={() => handleQty(1)}
          disabled={loading}
        >+</button>
      </div>

      <div className="item-meta">
        <span>Min: {item.min_stock} {item.unit}</span>
        {item.price > 0 && <span>₹{item.price}</span>}
        {daysLeft !== null && (
          <span style={{ color: isExpired ? "#ef4444" : isExpiring ? "#f59e0b" : "#10b981" }}>
            {isExpired ? `Expired ${Math.abs(daysLeft)}d ago` : `${daysLeft}d left`}
          </span>
        )}
      </div>

      {item.notes && <p className="item-notes">{item.notes}</p>}

      <div className="item-actions">
        <button className="btn-edit"   onClick={() => onEdit(item)}>✏️ Edit</button>
        <button className="btn-delete" onClick={handleDelete}>🗑️ Delete</button>
      </div>
    </div>
  );
}
