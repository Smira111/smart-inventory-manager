import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createItem } from "../services/api";
import ItemForm from "../components/ItemForm";

export default function AddItem() {
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (form) => {
    setSaving(true);
    try {
      await createItem(form);
      setSuccess(true);
      setTimeout(() => navigate("/inventory"), 1200);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to add item");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>➕ Add Grocery Item</h1>
        <button className="btn-secondary" onClick={() => navigate("/inventory")}>
          ← Back to Inventory
        </button>
      </div>

      {success && (
        <div className="alert alert-success">
          ✅ Item added successfully! Redirecting…
        </div>
      )}

      <div className="form-card">
        <ItemForm onSubmit={handleSubmit} loading={saving} />
      </div>
    </div>
  );
}
