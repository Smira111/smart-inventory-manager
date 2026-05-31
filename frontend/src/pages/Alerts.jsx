import { useState, useEffect } from "react";
import { getLowStock, getExpiry, addShopping } from "../services/api";

export default function Alerts() {
  const [low,     setLow]     = useState([]);
  const [expiry,  setExpiry]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg,     setMsg]     = useState("");

  useEffect(() => {
    Promise.all([getLowStock(), getExpiry()])
      .then(([l, e]) => { setLow(l.data); setExpiry(e.data); })
      .finally(() => setLoading(false));
  }, []);

  const showMsg = (m) => { setMsg(m); setTimeout(() => setMsg(""), 3000); };

  const addToList = async (item) => {
    try {
      await addShopping({ item_id: item.id, quantity: item.min_stock, unit: item.unit, source: "lowstock" });
      showMsg(`"${item.name}" added to shopping list!`);
    } catch { showMsg("Failed to add to list"); }
  };

  const daysLeft = (date) =>
    Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24));

  if (loading) return <div className="page-loading">Loading alerts…</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>🔔 Alerts</h1>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      {/* Low Stock */}
      <div className="section-card">
        <h2 style={{ color: "#f59e0b" }}>⚠️ Low Stock ({low.length})</h2>
        {low.length === 0 ? (
          <p className="empty-msg">✅ All items are well-stocked!</p>
        ) : (
          <div className="alert-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Current</th>
                  <th>Minimum</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {low.map((i) => (
                  <tr key={i.id} className="row-low">
                    <td><strong>{i.name}</strong></td>
                    <td><span className="item-category">{i.category}</span></td>
                    <td style={{ color: "#ef4444", fontWeight: 600 }}>{i.quantity} {i.unit}</td>
                    <td>{i.min_stock} {i.unit}</td>
                    <td>
                      <button className="btn-sm btn-primary" onClick={() => addToList(i)}>
                        + Add to List
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Expiry */}
      <div className="section-card">
        <h2 style={{ color: "#ef4444" }}>⏳ Expiry Alerts ({expiry.length})</h2>
        {expiry.length === 0 ? (
          <p className="empty-msg">✅ No items expiring in the next 7 days!</p>
        ) : (
          <div className="alert-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {expiry.map((i) => {
                  const d = daysLeft(i.expiry_date);
                  const isExpired = d < 0;
                  return (
                    <tr key={i.id} className={isExpired ? "row-expired" : "row-expiring"}>
                      <td><strong>{i.name}</strong></td>
                      <td><span className="item-category">{i.category}</span></td>
                      <td>{i.quantity} {i.unit}</td>
                      <td>{i.expiry_date}</td>
                      <td>
                        <span className={`badge ${isExpired ? "badge-expired" : "badge-expiring"}`}>
                          {isExpired
                            ? `Expired ${Math.abs(d)} day${Math.abs(d) !== 1 ? "s" : ""} ago`
                            : d === 0 ? "Expires today!"
                            : `${d} day${d !== 1 ? "s" : ""} left`}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
