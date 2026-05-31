import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login as loginAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [form,  setForm]  = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy,  setBusy]  = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      const r = await loginAPI(form);
      login(r.data.token, r.data.user);
      navigate("/");
    } catch (err) {
      const msg = err.response?.data?.error
               || err.message
               || "Login failed — make sure the backend is running on port 5000";
      setError(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🛒</div>
        <h1 className="auth-title">SmartGrocery</h1>
        <p className="auth-subtitle">Sign in to your account</p>

        {error && (
          <div className="alert alert-error">
            {error}
            {error.includes("backend") && (
              <div style={{ marginTop: 8, fontSize: 12 }}>
                Run: <code>cd backend && python app.py</code>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Email</label>
            <input
              type="email" required placeholder="you@example.com"
              value={form.email} onChange={set("email")}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password" required placeholder="••••••••"
              value={form.password} onChange={set("password")}
            />
          </div>
          <button type="submit" className="btn-primary full-w" disabled={busy}>
            {busy ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}
