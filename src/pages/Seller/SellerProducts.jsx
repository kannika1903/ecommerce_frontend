import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SellerLayout from "../../layouts/SellerLayout";
import { api } from "../../services/api";
import "./SellerProducts.css";

/* ================= HELPER ================= */
const buildCategoryOptions = (categories, parentPath = "") => {
  let result = [];

  categories.forEach((cat) => {
    const path = parentPath ? `${parentPath} > ${cat.name}` : cat.name;

    if (!cat.children || cat.children.length === 0) {
      // ✅ only leaf categories selectable
      result.push({ id: cat.id, label: path });
    } else {
      result = result.concat(buildCategoryOptions(cat.children, path));
    }
  });

  return result;
};

const findCategoryPath = (categories, categoryId, path = "") => {
  for (const cat of categories) {
    const currentPath = path ? `${path} > ${cat.name}` : cat.name;
    if (cat.id === categoryId) return currentPath;

    if (cat.children?.length) {
      const found = findCategoryPath(cat.children, categoryId, currentPath);
      if (found) return found;
    }
  }
  return null;
};

export default function SellerProducts() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    description: "",
    brand: "",
    categoryId: "",
    image: null,
  });

  /* ================= LOAD DATA ================= */
  const loadData = async () => {
    try {
      setLoading(true);

      // ✅ Seller will get ONLY own products because backend filters by role
      const productRes = await api.get("/products/seller");

      // categories are common
      const categoryRes = await api.get("/category/read");

      setProducts(productRes.products || []);
      setCategories(categoryRes.categories || []);
      setCategoryOptions(buildCategoryOptions(categoryRes.categories || []));
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to load products/categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  /* ================= FORM HANDLERS ================= */
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({ ...prev, [name]: files ? files[0] : value }));
  };

  const resetForm = () => {
    setForm({
      name: "",
      description: "",
      brand: "",
      categoryId: "",
      image: null,
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const fd = new FormData();

      // append fields
      Object.entries(form).forEach(([k, v]) => {
        if (v !== null && v !== "" && v !== undefined) {
          fd.append(k, v);
        }
      });

      if (editingId) {
        await api.putForm(`/products/update/${editingId}`, fd);
      } else {
        await api.postForm("/products/create", fd);
      }

      await loadData();
      resetForm();
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to save product");
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);

    setForm({
      name: product.name || "",
      description: product.description || "",
      brand: product.brand || "",
      categoryId: product.categoryId || "",
      image: null, // file cannot be prefilled
    });

    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;

    try {
      await api.del(`/products/delete/${id}`);
      await loadData();
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to delete product");
    }
  };

  // ✅ Manage variants (Seller)
  const handleManageVariants = (product) => {
    navigate(`/seller/products/${product.id}/variants`);
  };

  /* ================= UI ================= */
  return (
    <SellerLayout>
      <div className="products-page">
        <h1>My Products</h1>

        {!showForm && (
          <button className="add-product-btn" onClick={() => setShowForm(true)}>
            + Add Product
          </button>
        )}

        {loading && <p>Loading...</p>}

        {/* ===== FORM ===== */}
        {showForm && (
          <form className="product-form-card" onSubmit={handleSubmit}>
            <input
              name="name"
              placeholder="Product Name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <textarea
              name="description"
              placeholder="Description"
              value={form.description}
              onChange={handleChange}
            />

            <input
              name="brand"
              placeholder="Brand"
              value={form.brand}
              onChange={handleChange}
            />

            <select
              name="categoryId"
              value={form.categoryId}
              onChange={handleChange}
              required
            >
              <option value="">Select Category</option>
              {categoryOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>

            <input type="file" name="image" onChange={handleChange} />

            <div className="form-actions">
              <button type="button" onClick={resetForm}>
                Cancel
              </button>

              <button type="submit">{editingId ? "Update" : "Create"}</button>
            </div>
          </form>
        )}

        {/* ===== TABLE ===== */}
        {!showForm && !loading && (
          <table className="product-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Image</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>

                  <td>{findCategoryPath(categories, p.categoryId) || "N/A"}</td>

                  {/* ✅ Price + stock from first variant */}
                  <td>₹{p.variants?.[0]?.price || 0}</td>
                  <td>{p.variants?.[0]?.stock || 0}</td>

                  <td>
                    {p.image && (
                      <img
                        src={`http://localhost:5000${p.image}`}
                        alt=""
                        width={45}
                        style={{ borderRadius: "6px" }}
                      />
                    )}
                  </td>

                  <td>
                    <button onClick={() => handleEdit(p)}>Edit</button>
                    <button onClick={() => handleDelete(p.id)}>Delete</button>

                    <button onClick={() => handleManageVariants(p)}>
                      Manage Variants
                    </button>
                  </td>
                </tr>
              ))}

              {products.length === 0 && (
                <tr>
                  <td colSpan={6}>No products found</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </SellerLayout>
  );
}
