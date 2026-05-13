import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useProduct } from "../../hooks/useProduct";
import { api } from "../../services/api";
import "./ProductList.css";

export default function ProductList() {
  const { products, loading } = useProduct();

  const [search, setSearch] = useState("");
  const [wishlistIds, setWishlistIds] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);
  const [expandedCategories, setExpandedCategories] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [toast, setToast] = useState(""); // <-- toast message
  const [reviewProduct, setReviewProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState("");

  const itemsPerPage = 12;

  // ---------- Helpers ----------
  const getCategoryId = (cat) => String(cat?.id ?? cat?._id ?? "");
  const getProductCategoryId = (p) =>
    String(p?.categoryId ?? p?.category?.id ?? p?.category?._id ?? "");

  const collectCategoryIds = (cat) => {
    const ids = [getCategoryId(cat)];
    if (cat?.children?.length) {
      cat.children.forEach((child) => ids.push(...collectCategoryIds(child)));
    }
    return ids;
  };

  // ---------- Load wishlist ----------
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const res = await api.get("/wishlist/read");
  
        // ✅ res is already an array
        setWishlistIds(res.map(item => String(item.productId)));
      } catch {
        setWishlistIds([]);
      }
    };
  
    fetchWishlist();
  }, []);
  
  
  // ---------- Load categories ----------
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get("/category/read");
        setCategories(res?.categories || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCategories();
  }, []);

  // ---------- Show toast ----------
  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 2000); // hide after 2s
  };

  // ---------- Toggle wishlist ----------
  const toggleWishlist = async (productId) => {
    const pid = String(productId);
  
    try {
      if (wishlistIds.includes(pid)) {
        // remove
        await api.del(`/wishlist/delete/${pid}`);
        setWishlistIds((prev) => prev.filter((id) => id !== pid));
        showToast("Removed from wishlist");
      } else {
        // add
        await api.post("/wishlist/create", { productId: Number(pid) });
        setWishlistIds((prev) => [...prev, pid]);
        showToast("Added to wishlist");
      }
    } catch (err) {
      const msg = err?.response?.data?.message;
  
      // ✅ HANDLE ALREADY EXISTS CASE
      if (msg === "Already in wishlist") {
        setWishlistIds((prev) =>
          prev.includes(pid) ? prev : [...prev, pid]
        );
        showToast("Already in wishlist ❤️");
        return;
      }
  
      console.error("Wishlist error:", err);
      showToast("Something went wrong");
    }
  };

  const openReviews = async (e, product) => {
    e.preventDefault();
    e.stopPropagation();

    setReviewProduct(product);
    setReviews([]);
    setReviewsError("");
    setReviewsLoading(true);

    try {
      const res = await api.get(`/review/read/${product.id}`);
      setReviews(res.reviews || []);
    } catch (err) {
      console.error("Failed to load reviews", err);
      setReviewsError(err.message || "Failed to load customer reviews");
    } finally {
      setReviewsLoading(false);
    }
  };
  

  // ---------- Expand / collapse category ----------
  const toggleExpand = (id) => {
    setExpandedCategories((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // ---------- Category Item (Recursive) ----------
  const CategoryItem = ({ category, level = 0 }) => {
    const id = getCategoryId(category);
    const hasChildren = !!category?.children?.length;
    const isOpen = expandedCategories.includes(id);
    const isSelected = getCategoryId(selectedCategory) === id;

    const onSelect = () => {
      setSelectedCategory(category);
      setSelectedCategoryIds(collectCategoryIds(category));
      setCurrentPage(1);

      if (hasChildren && !isOpen) {
        setExpandedCategories((prev) => [...prev, id]);
      }
    };

    const onToggle = (e) => {
      e.stopPropagation();
      toggleExpand(id);
    };

    return (
      <div className="cat-node" style={{ paddingLeft: `${12 + level * 14}px` }}>
        <button
          type="button"
          className={`cat-row ${isSelected ? "active" : ""}`}
          onClick={onSelect}
        >
          <span className="cat-label">{category.name}</span>

          {hasChildren ? (
            <span
              className={`cat-chevron ${isOpen ? "open" : ""}`}
              onClick={onToggle}
              role="button"
            >
              ▸
            </span>
          ) : (
            <span className="cat-dot" />
          )}
        </button>

        {hasChildren && isOpen && (
          <div className="cat-children">
            {category.children.map((child) => (
              <CategoryItem key={getCategoryId(child)} category={child} level={level + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  // ---------- Filter + paginate ----------
  const filteredProducts = useMemo(() => {
    const s = search.trim().toLowerCase();

    return (products || [])
      .filter((p) => (s ? (p?.name || "").toLowerCase().includes(s) : true))
      .filter((p) =>
        selectedCategoryIds.length
          ? selectedCategoryIds.includes(getProductCategoryId(p))
          : true
      );
  }, [products, search, selectedCategoryIds]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  if (loading) return <p className="loading">Loading products...</p>;

  return (
    <div className="product-list-container">
      <h2 className="title">All Products</h2>

      <div className="product-page-content">
        {/* ---------- Sidebar ---------- */}
        <div className="category-sidebar">
          <div className="cat-header">
            <h3>Categories</h3>
            {selectedCategory && (
              <button
                className="cat-clear"
                onClick={() => {
                  setSelectedCategory(null);
                  setSelectedCategoryIds([]);
                  setCurrentPage(1);
                }}
              >
                Clear
              </button>
            )}
          </div>

          <div className="cat-list">
            {categories.map((cat) => (
              <CategoryItem key={getCategoryId(cat)} category={cat} />
            ))}
          </div>
        </div>

        {/* ---------- Products ---------- */}
        <div className="product-grid-container">
          <input
            type="text"
            className="search-box"
            placeholder="Search products..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />

          {selectedCategory && (
            <div className="selected-pill">
              Showing: <span>{selectedCategory.name}</span>
            </div>
          )}

          {paginatedProducts.length === 0 ? (
            <div className="empty-state">No products found.</div>
          ) : (
            <div className="product-grid">
              {paginatedProducts.map((product) => (
                <div key={product.id} className="product-card">
                  <button
                    className={`wishlist-btn ${
                      wishlistIds.includes(String(product.id)) ? "active" : ""
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      toggleWishlist(product.id);
                    }}
                    aria-label="wishlist"
                    type="button"
                  >
                    ♥
                  </button>

                  <Link to={`/products/${product.id}`} className="product-link">
                    <img
                      src={`http://localhost:5000${product.image}`}
                      alt={product.name}
                      className="product-img"
                    />
                    {/* ✅ Brand */}
<p className="brand">{product.brand || "No Brand"}</p>
                    <h3>{product.name}</h3>
                


{/* ✅ Rating + Reviews */}
<button
  type="button"
  className="rating"
  onClick={(e) => openReviews(e, product)}
  aria-label={`Show customer reviews for ${product.name}`}
>
  ⭐ {product.avgRating?.toFixed(1) || 0} / 5
  <span> ({product.numReviews || 0})</span>
</button>

<p className="price">₹{Number(product.price || 0).toLocaleString()}</p>
 

                
                  </Link>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="pagination">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
              >
                Prev
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  className={page === currentPage ? "active" : ""}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {reviewProduct && (
        <div className="reviews-overlay" onClick={() => setReviewProduct(null)}>
          <div className="reviews-section" onClick={(e) => e.stopPropagation()}>
            <div className="reviews-header">
              <h3>{reviewProduct.name} Reviews</h3>
              <button
                type="button"
                className="reviews-close-btn"
                onClick={() => setReviewProduct(null)}
                aria-label="Close customer reviews"
              >
                x
              </button>
            </div>

            {reviewsLoading && <p>Loading reviews...</p>}
            {reviewsError && <p className="reviews-error">{reviewsError}</p>}
            {!reviewsLoading && !reviewsError && reviews.length === 0 && (
              <p>No reviews yet.</p>
            )}

            <div className="reviews-grid">
              {reviews.map((review) => (
                <div className="review-card" key={review.id}>
                  <div className="review-header">
                    <strong>{review.user?.name || "Customer"}</strong>
                    <span className="review-stars">{review.rating} / 5</span>
                  </div>
                  <p className="review-comment">
                    {review.comment || "No comment added."}
                  </p>
                  {review.createdAt && (
                    <p className="review-date">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ---------- Toast Message ---------- */}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
