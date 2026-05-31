import { useState, useEffect } from "react";
import { getDashboard, getLowStock, getExpiry } from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";

const COLORS = ["#6366f1","#10b981","#f59e0b","#ef4444","#3b82f6","#8b5cf6","#ec4899","#14b8a6"];

export default function Dashboard() {
  const { user }          = useAuth();
  const [stats,  setStats]  = useState(null);
  const [low,    setLow]    = useState([]);
  const [expiry, setExpiry] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDashboard(), getLowStock(), getExpiry()])
      .then(([s, l, e]) => {
        setStats(s.data);
        setLow(l.data);
        setExpiry(e.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading">Loading dashboard…</div>;

  const statCards = [
    { label: "Total Items",      value: stats.total_items,      icon: "📦", color: "#6366f1" },
    { label: "Low Stock",        value: stats.low_stock,        icon: "⚠️",  color: "#f59e0b" },
    { label: "Expiring Soon",    value: stats.expiring_soon,    icon: "⏳",  color: "#ef4444" },
    { label: "Shopping Pending", value: stats.shopping_pending, icon: "🛒",  color: "#10b981" },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <h1>Welcome back, {user?.name}! 👋</h1>
        <p className="page-sub">Here's your pantry overview</p>
      </div>

      {/* Stat Cards */}
      <div className="stat-grid">
        {statCards.map((s) => (
          <div className="stat-card" key={s.label} style={{ borderLeft: `4px solid ${s.color}` }}>
            <div className="stat-icon">{s.icon}</div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      {stats.categories.length > 0 && (
        <div className="charts-row">
          <div className="chart-card">
            <h2>Items by Category</h2>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={stats.categories}
                  dataKey="count"
                  nameKey="category"
                  cx="50%" cy="50%"
                  outerRadius={90}
                  label={({ category, count }) => `${category} (${count})`}
                >
                  {stats.categories.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h2>Category Breakdown</h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={stats.categories}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Alert Previews */}
      <div className="alert-row">
        {low.length > 0 && (
          <div className="alert-preview alert-low">
            <h2>🔴 Low Stock Items ({low.length})</h2>
            <ul>
              {low.slice(0, 5).map((i) => (
                <li key={i.id}>
                  <strong>{i.name}</strong> — {i.quantity}/{i.min_stock} {i.unit}
                </li>
              ))}
              {low.length > 5 && <li>+{low.length - 5} more…</li>}
            </ul>
          </div>
        )}

        {expiry.length > 0 && (
          <div className="alert-preview alert-expiry">
            <h2>⏳ Expiring Soon ({expiry.length})</h2>
            <ul>
              {expiry.slice(0, 5).map((i) => (
                <li key={i.id}>
                  <strong>{i.name}</strong> — {i.expiry_date}
                </li>
              ))}
              {expiry.length > 5 && <li>+{expiry.length - 5} more…</li>}
            </ul>
          </div>
        )}

        {low.length === 0 && expiry.length === 0 && (
          <div className="alert-preview alert-ok">
            <h2>✅ All Good!</h2>
            <p>No low-stock or expiry alerts right now.</p>
          </div>
        )}
      </div>

      {/* Recent Activity */}
      {stats.recent_activity?.length > 0 && (
        <div className="section-card">
          <h2>🕐 Recent Activity</h2>
          <table className="data-table">
            <thead>
              <tr><th>Item</th><th>Quantity</th><th>Last Updated</th></tr>
            </thead>
            <tbody>
              {stats.recent_activity.map((r, i) => (
                <tr key={i}>
                  <td>{r.name}</td>
                  <td>{r.quantity} {r.unit}</td>
                  <td>{new Date(r.updated_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
