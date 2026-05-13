import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import SellerLayout from "../../layouts/SellerLayout";
import { api } from "../../services/api";
import { VARIANT_FIELDS } from "../../config/variantField";


/* ================= LABEL ================= */
const formatLabel = (key) => {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (s) => s.toUpperCase());
};

export default function ProductVariant() {
  const { productId } = useParams();

  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({});
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  /* ==============================
      LOAD PRODUCT + VARIANTS
  ============================== */
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      setMsg("");

      // 1) get product (for category fullSlug)
      const prodRes = await api.get(`/products/read/${productId}`);
      setProduct(prodRes);

      // 2) get variants ONLY for this product
      const varRes = await api.get(`/variant/read/${productId}`);
      setVariants(varRes || []);
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "Failed to load product/variants");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line
  }, [productId]);

  /* ==============================
      CATEGORY KEY
  ============================== */
  const categoryKey = useMemo(() => {
    return (
      product?.category?.fullSlug ||
      product?.category?.slug ||
      ""
    ).toLowerCase();
  }, [product]);

  /* ==============================
      DYNAMIC VARIANT FIELDS
  ============================== */
  const variantFields = useMemo(() => {
    if (!categoryKey) return ["price", "stock", "sku", "isActive", "color"];

    // 1) exact match
    if (VARIANT_FIELDS[categoryKey]) return VARIANT_FIELDS[categoryKey];

    // 2) partial match (example: electronics/laptop includes electronics/laptop/gaming-laptop)
    const foundKey = Object.keys(VARIANT_FIELDS).find((k) =>
      categoryKey.includes(k.toLowerCase())
    );

    if (foundKey) return VARIANT_FIELDS[foundKey];

    // 3) fallback
    return ["price", "stock", "sku", "isActive", "color"];
  }, [categoryKey]);

  /* ==============================
      INIT FORM
  ============================== */
  useEffect(() => {
    const initial = {};
    variantFields.forEach((f) => {
      if (f === "isActive") initial[f] = true;
      else initial[f] = "";
    });
    setForm(initial);
  }, [variantFields]);

  /* ==============================
      INPUT HANDLER
  ============================== */
  const handleChange = (e, isEdit = false) => {
    const { name, value, type, checked } = e.target;

    const finalValue = type === "checkbox" ? checked : value;

    if (isEdit) {
      setEditForm((prev) => ({ ...prev, [name]: finalValue }));
    } else {
      setForm((prev) => ({ ...prev, [name]: finalValue }));
    }
  };

  /* ==============================
      PAYLOAD CLEANER
  ============================== */
  const buildPayload = (data) => {
    const payload = {};

    variantFields.forEach((f) => {
      let v = data[f];

      if (v === "" || v === null || v === undefined) return;

      // numeric conversions
      if (["price", "stock", "weight", "screenSize", "packOf", "liter"].includes(f)) {
        v = Number(v);
        if (Number.isNaN(v)) return;
      }

      payload[f] = v;
    });

    return payload;
  };

  /* ==============================
      CREATE
  ============================== */
  const handleCreate = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setMsg("");

      if (!form.price) return setError("Price is required");
      if (!form.stock) return setError("Stock is required");

      const payload = buildPayload(form);

      await api.post(`/variant/create`, {
        productId: Number(productId),
        ...payload,
      });

      setMsg("Variant created successfully ✅");
      await fetchData();
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "Failed to create variant");
    }
  };

  /* ==============================
      START EDIT
  ============================== */
  const startEdit = (variant) => {
    setEditId(variant.id);

    const initial = {};
    variantFields.forEach((f) => {
      if (variant[f] === null || variant[f] === undefined) {
        initial[f] = f === "isActive" ? true : "";
      } else {
        initial[f] = variant[f];
      }
    });

    setEditForm(initial);
  };

  /* ==============================
      CANCEL EDIT
  ============================== */
  const cancelEdit = () => {
    setEditId(null);
    setEditForm({});
  };

  /* ==============================
      UPDATE
  ============================== */
  const handleUpdate = async (variantId) => {
    try {
      setError("");
      setMsg("");

      const payload = buildPayload(editForm);

      await api.put(`/variant/update/${variantId}`, payload);

      setMsg("Variant updated successfully ✅");
      cancelEdit();
      await fetchData();
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "Failed to update variant");
    }
  };

  /* ==============================
      DELETE
  ============================== */
  const handleDelete = async (variantId) => {
    if (!window.confirm("Delete this variant?")) return;

    try {
      setError("");
      setMsg("");

      await api.del(`/variant/delete/${variantId}`);

      setMsg("Variant deleted ✅");
      await fetchData();
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "Failed to delete variant");
    }
  };

  /* ==============================
      UI
  ============================== */
  if (loading) return <div className="pv-loading">Loading...</div>;
  if (!product) return <div className="pv-error">Product not found</div>;

  return (
    <SellerLayout>
      <div className="pv-page">
        <div className="pv-header">
          <div>
            <h2>Manage Variants</h2>

            <p className="pv-sub">
              Product: <b>{product.name}</b>
            </p>

            <p className="pv-sub">
              Category:{" "}
              <b>{product?.category?.fullSlug || product?.category?.slug}</b>
            </p>
          </div>

          <Link className="pv-back" to="/admin/products">
            ← Back
          </Link>
        </div>

        {error && <div className="pv-alert pv-alert-error">{error}</div>}
        {msg && <div className="pv-alert pv-alert-success">{msg}</div>}

        {/* ======================
              CREATE VARIANT FORM
        ====================== */}
        <div className="pv-card">
          <h3>Create New Variant</h3>

          <form className="pv-form" onSubmit={handleCreate}>
            <div className="pv-grid">
              {variantFields.map((field) => (
                <div className="pv-field" key={field}>
                  <label>{formatLabel(field)}</label>

                  {field === "isActive" ? (
                    <input
                      type="checkbox"
                      name={field}
                      checked={!!form[field]}
                      onChange={handleChange}
                    />
                  ) : (
                    <input
                      type={
                        ["price", "stock", "weight", "screenSize", "packOf", "liter"].includes(field)
                          ? "number"
                          : "text"
                      }
                      name={field}
                      value={form[field] ?? ""}
                      onChange={handleChange}
                      placeholder={`Enter ${formatLabel(field)}`}
                    />
                  )}
                </div>
              ))}
            </div>

            <button className="pv-btn" type="submit">
              Create Variant
            </button>
          </form>
        </div>

        {/* ======================
              VARIANTS TABLE
        ====================== */}
        <div className="pv-card">
          <h3>Existing Variants</h3>

          {variants.length === 0 ? (
            <p>No variants found.</p>
          ) : (
            <div className="pv-table-wrap">
              <table className="pv-table">
                <thead>
                  <tr>
                    <th>ID</th>

                    {variantFields.map((field) => (
                      <th key={field}>{formatLabel(field)}</th>
                    ))}

                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {variants.map((v) => (
                    <tr key={v.id}>
                      <td>{v.id}</td>

                      {variantFields.map((field) => (
                        <td key={field}>
                          {editId === v.id ? (
                            field === "isActive" ? (
                              <input
                                type="checkbox"
                                name={field}
                                checked={!!editForm[field]}
                                onChange={(e) => handleChange(e, true)}
                              />
                            ) : (
                              <input
                                type={
                                  ["price", "stock", "weight", "screenSize", "packOf", "liter"].includes(field)
                                    ? "number"
                                    : "text"
                                }
                                name={field}
                                value={editForm[field] ?? ""}
                                onChange={(e) => handleChange(e, true)}
                              />
                            )
                          ) : field === "isActive" ? (
                            v[field] ? "Yes" : "No"
                          ) : (
                            v[field] ?? "-"
                          )}
                        </td>
                      ))}

                      <td className="pv-actions">
                        {editId === v.id ? (
                          <>
                            <button
                              type="button"
                              className="pv-btn small"
                              onClick={() => handleUpdate(v.id)}
                            >
                              Save
                            </button>

                            <button
                              type="button"
                              className="pv-btn-outline small"
                              onClick={cancelEdit}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="pv-btn small"
                              onClick={() => startEdit(v)}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className="pv-btn-danger small"
                              onClick={() => handleDelete(v.id)}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </SellerLayout>
  );
}
