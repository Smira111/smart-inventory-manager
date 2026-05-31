import { useState, useEffect, useCallback } from "react";
import { getItems, createItem, updateItem, getCategories } from "../services/api";
import ItemCard from "../components/ItemCard";
import ItemForm from "../components/ItemForm";
import Modal    from "../components/Modal";

export default function Inventory() {
  const [items,      setItems]      = useState([]);
  const [categories, setCategories] = useState([]);
  const [search,     setSearch]     = useState("");
  const [category,   setCategory]   = useState("");
  const [loading,    setLoading]    = useState(true);
  const [editItem,   setEditItem]   = useState(null);   // item being edited
  const [saving,     setSaving]     = useState(false);
  const [showAdd,    setShowAdd]    = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await getItems({ search, category });
      setItems(r.data);
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    getCategories().then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  const handleAdd = async (form) => {
    setSaving(true);
    try {
      const r = await createItem(form);
      setItems((p) => [r.data, ...p]);
      setShowAdd(false);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to add item");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (form) => {
    setSaving(true);
    try {
      const r = await updateItem(editItem.id, form);
      setItems((p) => p.map((i) => (i.id === r.data.id ? r.data : i)));
      setEditItem(null);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to update item");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate  = (updated) => setItems((p) => p.map((i) => (i.id === updated.id ? updated : i)));
  const handleDelete  = (id)      => setItems((p) => p.filter((i) => i.id !== id));

  return (
    <div className="page">
      <div className="page-header">
        <h1>📦 Inventory</h1>
        <button className="btn-primary" onClick={() => setShowAdd(true)}>+ Add Item</button>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <input
          className="search-input"
          type="text" placeholder="🔍 Search items…"
          value={search} onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="filter-select"
          value={category} onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Items Grid */}
      {loading ? (
        <div className="page-loading">Loading inventory…</div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <p>No items found. Add your first grocery item!</p>
          <button className="btn-primary" onClick={() => setShowAdd(true)}>+ Add Item</button>
        </div>
      ) : (
        <div className="items-grid">
          {items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              onEdit={setEditItem}
            />
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAdd && (
        <Modal title="Add Grocery Item" onClose={() => setShowAdd(false)}>
          <ItemForm onSubmit={handleAdd} onCancel={() => setShowAdd(false)} loading={saving} />
        </Modal>
      )}

      {/* Edit Modal */}
      {editItem && (
        <Modal title="Edit Item" onClose={() => setEditItem(null)}>
          <ItemForm
            initial={editItem}
            onSubmit={handleEdit}
            onCancel={() => setEditItem(null)}
            loading={saving}
          />
        </Modal>
      )}
    </div>
  );
}
