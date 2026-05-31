import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register as registerAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form,  setForm]  = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy,  setBusy]  = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirm) {
      setError("Passwords do not match"); return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters"); return;
    }

    setBusy(true);
    try {
      const r = await registerAPI({
        name:     form.name.trim(),
        email:    form.email.trim(),
        password: form.password,
      });
      login(r.data.token, r.data.user);
      navigate("/");
    } catch (err) {
      // Show the actual server error message, not a generic one
      const msg = err.response?.data?.error
               || err.message
               || "Registration failed — make sure the backend is running on port 5000";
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
        <p className="auth-subtitle">Create your free account</p>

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
            <label>Full Name</label>
            <input
              type="text" required placeholder="John Doe"
              value={form.name} onChange={set("name")}
            />
          </div>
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
              type="password" required placeholder="Min. 6 characters"
              value={form.password} onChange={set("password")}
            />
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password" required placeholder="Repeat password"
              value={form.confirm} onChange={set("confirm")}
            />
          </div>
          <button type="submit" className="btn-primary full-w" disabled={busy}>
            {busy ? "Creating account…" : "Create Account"}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
