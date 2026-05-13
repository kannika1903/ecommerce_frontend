// src/pages/order/Checkout.jsx
import React, { useState } from "react";
import { useCart } from "../../context/CartContext.jsx";
import { useNavigate } from "react-router-dom";
import "./Checkout.css";

export default function Checkout() {
  const { cartItems, checkoutCart } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Calculate total using variant price
  const totalAmount = cartItems.reduce(
    (acc, item) => {
      const variantPrice = item.variant?.price || 0;
      return acc + variantPrice * item.quantity;
    },
    0
  );

  const handleCheckout = async () => {
    if (!address.trim()) return setError("Please enter delivery address");

    try {
      setLoading(true);
      setError("");

      const result = await checkoutCart(address, paymentMethod);

      // ⭐ COD ORDER SUCCESS → redirect to order success page
      if (paymentMethod === "COD") {
        navigate(`/order-success/${result.id}`);
        return;
      }

      // ⭐ ONLINE PAYMENT (Stripe Checkout)
      if (paymentMethod === "ONLINE") {
        if (!result.url) {
          setError("Stripe session creation failed");
          return;
        }

        // Redirect user to Stripe Hosted Checkout page
        window.location.href = result.url;
        return;
      }
    } catch (err) {
      console.error("Checkout error:", err);
      setError("Checkout failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page">
      <h2>Checkout</h2>

      {/* Cart Empty */}
      {cartItems.length === 0 && <p>Your cart is empty</p>}

      {/* Cart Items */}
      {cartItems.length > 0 && (
        <>
          <div className="checkout-items">
            {cartItems.map((item) => {
              const variant = item.variant || {};
              const product = variant.product || {};
              const variantPrice = variant.price || 0;
              
              // Build variant display string
              const variantAttributes = [];
              if (variant.color) variantAttributes.push(`Color: ${variant.color}`);
              if (variant.ram) variantAttributes.push(`RAM: ${variant.ram}`);
              if (variant.storage) variantAttributes.push(`Storage: ${variant.storage}`);
              if (variant.size) variantAttributes.push(`Size: ${variant.size}`);
              
              return (
                <div key={item.id} className="checkout-item">
                  <img
                    src={`http://localhost:5000${product.image || ''}`}
                    alt={product.name || 'Product'}
                    className="checkout-item-image"
                  />
                  <div className="checkout-item-details">
                    <p className="item-name">{product.name || 'Product'}</p>
                    {variantAttributes.length > 0 && (
                      <p className="item-variant">{variantAttributes.join(', ')}</p>
                    )}
                    <p className="item-price">
                      ₹{variantPrice.toLocaleString()} × {item.quantity} = ₹{(variantPrice * item.quantity).toLocaleString()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Total */}
          <h3 className="total-amount">Total: ₹{totalAmount}</h3>

          {/* Address */}
          <div className="checkout-section">
            <label>Delivery Address</label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter full address..."
            ></textarea>
          </div>

          {/* Payment Method */}
          <div className="checkout-section">
            <label>Payment Method</label>

            <div className="payment-options">
              <label>
                <input
                  type="radio"
                  value="COD"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                />
                Cash on Delivery (COD)
              </label>

              <label>
                <input
                  type="radio"
                  value="ONLINE"
                  checked={paymentMethod === "ONLINE"}
                  onChange={() => setPaymentMethod("ONLINE")}
                />
                Online Payment (Stripe)
              </label>
            </div>
          </div>

          {/* Error */}
          {error && <p className="error">{error}</p>}

          {/* Checkout Button */}
          <button className="checkout-btn" onClick={handleCheckout} disabled={loading}>
            {loading ? "Processing..." : "Place Order"}
          </button>
        </>
      )}
    </div>
  );
}
