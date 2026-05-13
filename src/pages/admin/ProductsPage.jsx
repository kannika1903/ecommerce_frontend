
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import { api } from "../../services/api";
import "./ProductPage.css";

/* ================= HELPER ================= */
const buildCategoryOptions = (categories, parentPath = "") => {
  let result = [];

  categories.forEach((cat) => {
    const path = parentPath ? `${parentPath} > ${cat.name}` : cat.name;

    if (!cat.children || cat.children.length === 0) {
      // ✅ Only leaf categories selectable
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

/* ================= COMPONENT ================= */
export default function ProductsPage() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ UPDATED FORM: main image + multiple images
  const [form, setForm] = useState({
    name: "",
    brand: "",
    description: "",
    categoryId: "",
    image: null, // main image
    images: [], // multiple thumbnails
  });

  /* ================= FETCH DATA ================= */
  const loadData = async () => {
    try {
      setLoading(true);

      const productRes = await api.get("/products/read");
      const categoryRes = await api.get("/category/read");

      setProducts(productRes.products || []);
      setCategories(categoryRes.categories || []);
      setCategoryOptions(buildCategoryOptions(categoryRes.categories || []));

      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
      alert("Failed to load products/categories");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  /* ================= FORM HANDLERS ================= */
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    // ✅ main image
    if (name === "image") {
      setForm({ ...form, image: files?.[0] || null });
      return;
    }

    // ✅ multiple images
    if (name === "images") {
      setForm({ ...form, images: files ? Array.from(files) : [] });
      return;
    }

    // normal fields
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const fd = new FormData();

      // normal fields
      fd.append("name", form.name);
      fd.append("brand", form.brand);
      fd.append("description", form.description);
      fd.append("categoryId", form.categoryId);

      // main image
      if (form.image) {
        fd.append("image", form.image);
      }

      // multiple thumbnails
      if (form.images && form.images.length > 0) {
        form.images.forEach((file) => {
          fd.append("images", file); // ✅ same key multiple times
        });
      }

      if (editingId) {
        await api.putForm(`/products/update/${editingId}`, fd);
      } else {
        await api.postForm("/products/create", fd);
      }

      await loadData();
      setShowForm(false);
      setEditingId(null);

      // reset form
      setForm({
        name: "",
        brand: "",
        description: "",
        categoryId: "",
        image: null,
        images: [],
      });
    } catch (err) {
      console.error(err);
      alert("Failed to save product");
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);

    // ⚠️ Note:
    // We cannot set file input values (browser security)
    // So image/images will be reset
    setForm({
      name: product.name || "",
      brand: product.brand || "",
      description: product.description || "",
      categoryId: product.categoryId || "",
      image: null,
      images: [],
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
      alert("Failed to delete product");
    }
  };

  const handleManageVariants = (product) => {
    navigate(`/admin/products/${product.id}/variants`);
  };

  /* ================= UI ================= */
  return (
    <AdminLayout>
      <div className="products-page">
        <h1>Products</h1>

        {!showForm && (
          <button
            className="add-product-btn"
            onClick={() => setShowForm(true)}
          >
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

            <input
              name="brand"
              placeholder="Brand"
              value={form.brand}
              onChange={handleChange}
              required
            />

            <textarea
              name="description"
              placeholder="Description"
              value={form.description}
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

            {/* ✅ Main image */}
            <label style={{ fontWeight: "600", marginTop: "8px" }}>
              Main Image
            </label>
            <input type="file" name="image" onChange={handleChange} />

            {/* ✅ Multiple thumbnails */}
            <label style={{ fontWeight: "600", marginTop: "8px" }}>
              Thumbnail Images (Multiple)
            </label>
            <input
              type="file"
              name="images"
              multiple
              onChange={handleChange}
            />

            <div className="form-actions">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setForm({
                    name: "",
                    brand: "",
                    description: "",
                    categoryId: "",
                    image: null,
                    images: [],
                  });
                }}
              >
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
                <th>Main Image</th>
                <th>Thumbs</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>

                  <td>{findCategoryPath(categories, p.categoryId) || "N/A"}</td>

                  {/* NOTE: price from first variant */}
                  <td>₹{p.variants?.[0]?.price || 0}</td>

                  <td>{p.variants?.[0]?.stock || 0}</td>

                  {/* main image */}
                  <td>
                    {p.image ? (
                      <img
                        src={`http://localhost:5000${p.image}`}
                        alt=""
                        width={45}
                        height={45}
                        style={{ objectFit: "cover", borderRadius: "6px" }}
                      />
                    ) : (
                      "No"
                    )}
                  </td>

                  {/* thumbnails count */}
                  <td>{p.images?.length || 0}</td>

                  <td>
                    <button onClick={() => handleEdit(p)}>Edit</button>
                    <button onClick={() => handleDelete(p.id)}>Delete</button>
                    <button onClick={() => handleManageVariants(p)}>
                      Manage Variants
                    </button>
                    <button onClick={() => navigate(`/admin/products/${p.id}/videos`)}>
    Manage Videos
  </button>
                  </td>
                </tr>
              ))}

              {products.length === 0 && (
                <tr>
                  <td colSpan={7}>No products found</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
}



