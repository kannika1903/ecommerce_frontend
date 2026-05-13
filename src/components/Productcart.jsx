import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import "./Productcart.css";

const ProductCard = ({ product }) => {
  const rating = Math.round(product.avgRating || 0);
  const reviewsCount = product.numReviews || 0;

  const [wishlistIds, setWishlistIds] = useState([]);
  const [showReviews, setShowReviews] = useState(false);
  const [reviews, setReviews] = useState([]);
  const reviewsRef = useRef(null);

  // Load wishlist
  useEffect(() => {
    const loadWishlist = async () => {
      try {
        const res = await api.get("/wishlist/read");
        setWishlistIds(res.map((item) => item.productId));
      } catch {
        setWishlistIds([]);
      }
    };
    loadWishlist();
  }, []);

  // Toggle wishlist
  const toggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (wishlistIds.includes(product.id)) {
        await api.del(`/wishlist/delete/${product.id}`);
        setWishlistIds(wishlistIds.filter((id) => id !== product.id));
      } else {
        await api.post("/wishlist/create", { productId: product.id });
        setWishlistIds([...wishlistIds, product.id]);
      }
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        alert("Please login as Customer to use wishlist");
      } else {
        console.error(err);
      }
    }
  };

  // Open review modal and fetch reviews
  const openReviews = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await api.get(`/review/read/${product.id}`);
      setReviews(res.reviews || []);
      setShowReviews(true);
      setTimeout(() => {
        reviewsRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err) {
      console.error("Failed to load reviews", err);
    }
  };

  // Get first variant price (as per requirement - show price from variant 1st)
  // Priority: first variant from variants array > variant object > minPrice > price > 0
  let displayPrice = 0;
  
  if (product.variants && Array.isArray(product.variants) && product.variants.length > 0) {
    // Use first variant price (variant 1st)
    displayPrice = product.variants[0].price || 0;
  } else if (product.variant && product.variant.price) {
    // Fallback to variant object
    displayPrice = product.variant.price;
  } else if (product.minPrice) {
    // Fallback to minPrice
    displayPrice = product.minPrice;
  } else if (product.price) {
    // Fallback to product price
    displayPrice = product.price;
  }

  return (
    <div className="pc-card">
      {/* Wishlist */}
      <button
        className={`pc-wishlist ${wishlistIds.includes(product.id) ? "active" : ""}`}
        onClick={toggleWishlist}
      >
        ♥
      </button>

      {/* Product Image */}
      <Link to={`/products/${product.id}`} className="pc-image-link">
        <img
          src={`http://localhost:5000${product.image}`}
          alt={product.name}
          className="pc-img"
        />
      </Link>

      {/* Product Info */}
      <div className="pc-info">
        <h3 className="pc-title">{product.name}</h3>

        <div
          className="pc-rating clickable"
          onClick={openReviews}
          style={{ cursor: "pointer" }}
        >
          <span className="pc-stars pc-stars-filled">{"★".repeat(rating)}</span>
          <span className="pc-stars pc-stars-empty">{"★".repeat(5 - rating)}</span>
          <span className="pc-review-count">({reviewsCount})</span>
        </div>

        <p className="pc-price">₹{displayPrice.toLocaleString()}</p>
      </div>

      <Link to={`/products/${product.id}`} className="pc-btn-link">
        <button className="pc-view-btn">View Details</button>
      </Link>

      {/* Reviews Modal */}
      {showReviews && (
        <div className="reviews-overlay" onClick={() => setShowReviews(false)}>
          <div
            className="reviews-section"
            ref={reviewsRef}
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
          >
            <div className="reviews-header">
              <h3>Customer Reviews</h3>
              <button
                className="reviews-close-btn"
                onClick={() => setShowReviews(false)}
              >
                ✕
              </button>
            </div>

            {reviews.length === 0 && <p>No reviews yet.</p>}

            <div className="reviews-grid">
              {reviews.map((r) => (
                <div className="review-card" key={r.id}>
                  <div className="review-header">
                    <strong>{r.user?.name || "Customer"}</strong>
                    <span className="review-stars">⭐ {r.rating} / 5</span>
                  </div>
                  <p className="review-comment">{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductCard;
