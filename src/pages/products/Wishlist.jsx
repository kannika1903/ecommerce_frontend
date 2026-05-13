// Wishlist.jsx (UPDATED)
import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { api } from "../../services/api";
import "./Wishlist.css";

export default function Wishlist() {
  const [items, setItems] = useState([]);
  const [movingProductId, setMovingProductId] = useState(null);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const loadWishlist = useCallback(async () => {
    try {
      const res = await api.get("/wishlist/read");
      setItems(res || []);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        alert("Please login as customer to view wishlist");
        navigate("/login");
      }
    }
  }, [navigate]);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const removeFromWishlist = async (productId) => {
    try {
      await api.del(`/wishlist/delete/${productId}`);
      setItems((prev) =>
        prev.filter((item) => item.productId !== productId)
      );
    } catch {
      alert("Failed to remove item");
    }
  };

  const moveToCart = async (item) => {
    const variant = item.product?.variants?.find((v) => v.stock > 0);

    if (!variant) {
      alert("This product is currently out of stock");
      return;
    }

    try {
      setMovingProductId(item.productId);
      await addToCart(variant.id, 1);
      await api.del(`/wishlist/delete/${item.productId}`);
      setItems((prev) =>
        prev.filter((wishlistItem) => wishlistItem.productId !== item.productId)
      );
      alert("Moved to cart");
    } catch (err) {
      alert(err.message || "Failed to move item to cart");
    } finally {
      setMovingProductId(null);
    }
  };

  return (
    <main className="wishlist-page">
      <section className="wishlist-hero">
        <div>
          <span>Saved items</span>
          <h2>My Wishlist</h2>
          <p>Keep your favorite products ready and move them to cart anytime.</p>
        </div>
        <strong>{items.length} {items.length === 1 ? "item" : "items"}</strong>
      </section>

      {items.length === 0 ? (
        <section className="wishlist-empty">
          <h3>Your wishlist is empty</h3>
          <p>Save products you love and they will appear here.</p>
          <Link to="/products">Browse Products</Link>
        </section>
      ) : (
        <div className="wishlist-grid">
          {items.map((item) => (
            <div key={item.id} className="wishlist-card">
              <Link to={`/products/${item.product.id}`}>
                <img
                  src={`http://localhost:5000${item.product.image}`}
                  alt={item.product.name}
                />
                <h4>{item.product.name}</h4>
              </Link>
              <p className="wishlist-price">
                Rs. {item.product.variants?.length ? item.product.variants[0].price : "N/A"}
              </p>

              <div className="wishlist-actions">
                <button
                  className="wishlist-move-btn"
                  onClick={() => moveToCart(item)}
                  disabled={movingProductId === item.productId}
                >
                  {movingProductId === item.productId ? "Moving..." : "Move to Cart"}
                </button>
                <button
                  className="wishlist-remove-btn"
                  onClick={() => removeFromWishlist(item.productId)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
