// src/pages/cart/CartPage.jsx
import React, { useEffect } from "react";
import { useCart } from "../../context/CartContext";
import { useNavigate } from "react-router-dom";
import "./CartPage.css";

export default function CartPage() {
  const { cartItems, fetchCart, updateQty, removeItem, loading } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + (item.variant?.price || 0) * item.quantity,
    0
  );
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="cart-page">
      <section className="cart-hero">
        <div>
          <span>Shopping bag</span>
          <h2>Your Cart</h2>
          <p>Review products, update quantities, and continue to secure checkout.</p>
        </div>
        <strong>{totalItems} {totalItems === 1 ? "item" : "items"}</strong>
      </section>

      {loading && <p className="cart-status">Loading your cart...</p>}

      {!loading && cartItems.length === 0 && (
        <section className="empty">
          <h3>Your cart is empty</h3>
          <p>Add products to your cart and they will appear here.</p>
          <button type="button" onClick={() => navigate("/products")}>
            Browse Products
          </button>
        </section>
      )}

      {cartItems.length > 0 && (
        <div className="cart-layout">
          <section className="cart-items">
            {cartItems.map((item) => {
              const variant = item.variant || {};
              const product = variant.product || {};
              const variantPrice = variant.price || 0;
              const itemTotal = variantPrice * item.quantity;

              const variantAttributes = [];
              if (variant.color) variantAttributes.push(`Color: ${variant.color}`);
              if (variant.ram) variantAttributes.push(`RAM: ${variant.ram}`);
              if (variant.storage) variantAttributes.push(`Storage: ${variant.storage}`);
              if (variant.size) variantAttributes.push(`Size: ${variant.size}`);

              return (
                <article key={item.id} className="cart-item">
                  <img
                    src={`http://localhost:5000${product.image || ""}`}
                    alt={product.name || "Product"}
                    className="cart-item-image"
                  />

                  <div className="info">
                    <div className="cart-item-title-row">
                      <h4>{product.name || "Product"}</h4>
                      <span className="stock-badge">In Stock</span>
                    </div>

                    <p className="price">Rs. {variantPrice.toLocaleString()}</p>

                    {variantAttributes.length > 0 && (
                      <div className="variant-info">
                        {variantAttributes.map((attr) => (
                          <span key={attr} className="variant-attr">{attr}</span>
                        ))}
                      </div>
                    )}

                    <div className="cart-item-actions">
                      <div className="qty">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, item.quantity - 1)}
                          disabled={item.quantity === 1}
                        >
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="remove"
                        onClick={() => removeItem(item.id)}
                      >
                        Remove
                      </button>
                    </div>

                    <div className="cart-item-footer">
                      <span>Free delivery available</span>
                      <strong>Subtotal: Rs. {itemTotal.toLocaleString()}</strong>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          <aside className="checkout-box">
            <span>Order Summary</span>
            <div className="summary-row">
              <p>Items</p>
              <strong>{totalItems}</strong>
            </div>
            <div className="summary-row">
              <p>Delivery</p>
              <strong>Free</strong>
            </div>
            <div className="summary-total">
              <p>Total</p>
              <strong>Rs. {totalAmount.toLocaleString()}</strong>
            </div>
            <button className="checkout-btn" onClick={() => navigate("/checkout")}>
              Proceed to Checkout
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
