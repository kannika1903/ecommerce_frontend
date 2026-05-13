import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import { api } from "../../services/api";
import "./CategoriesPage.css";

/* ================= HELPERS ================= */
const flattenCategories = (categories, prefix = "") => {
  let result = [];

  categories.forEach((cat) => {
    const label = prefix ? `${prefix} > ${cat.name}` : cat.name;

    result.push({ id: cat.id, label });

    if (cat.children?.length) {
      result = result.concat(flattenCategories(cat.children, label));
    }
  });

  return result;
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [flatCategories, setFlatCategories] = useState([]);
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH ================= */
  const loadCategories = async () => {
    setLoading(true);
    const res = await api.get("/category/read");
    setCategories(res.categories || []);
    setFlatCategories(flattenCategories(res.categories || []));
    setLoading(false);
  };

  useEffect(() => {
    loadCategories();
  }, []);

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name,
      parentId: parentId ? Number(parentId) : null,
    };

    if (editId) {
      await api.put(`/category/update/${editId}`, payload);
    } else {
      await api.post("/category/create", payload);
    }

    setName("");
    setParentId("");
    setEditId(null);
    setShowForm(false);
    loadCategories();
  };

  /* ================= EDIT ================= */
  const handleEdit = (cat) => {
    setEditId(cat.id);
    setName(cat.name);
    setParentId(cat.parentId || "");
    setShowForm(true);
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    await api.del(`/category/delete/${id}`);
    loadCategories();
  };

  return (
    <AdminLayout>
      <div className="categories-page">
        <div className="categories-header">
          <div>
            <h1>Categories</h1>
            <p>Manage categories and sub-categories</p>
          </div>
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            + Add Category
          </button>
        </div>

        {/* ===== FORM ===== */}
        {showForm && (
          <div className="category-form-card">
            <h2>{editId ? "Edit Category" : "Add Category"}</h2>

            <form onSubmit={handleSubmit}>
              <label>Category Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <label>Parent Category (optional)</label>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
              >
                <option value="">— Root Category —</option>
                {flatCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editId ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ===== LIST ===== */}
        {!showForm && (
          <div className="category-list-card">
            <h2>All Categories</h2>

            {loading ? (
              <p>Loading...</p>
            ) : (
              <ul className="category-list">
                {flatCategories.map((c) => (
                  <li key={c.id} className="category-item">
                    <span>{c.label}</span>
                    <div>
                      <button
                        className="btn-edit"
                        onClick={() =>
                          handleEdit(
                            categories
                              .flatMap((x) => x.children ?? [])
                              .find((k) => k.id === c.id) || c
                          )
                        }
                      >
                        Edit
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(c.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
