import React from "react";
import { Link, useParams } from "react-router-dom";
import "./OrderCancel.css";

export default function OrderCancel() {
  const { orderId } = useParams();

  return (
    <div className="order-cancel-container">
      <div className="order-cancel-card">
        <h2> Payment Cancelled</h2>

        <p>
          Your payment for <strong>Order #{orderId}</strong> was cancelled.
        </p>

        <p>You can try again or continue shopping.</p>
        <Link to="/checkout" className="retry-btn">Try Again</Link>

        <Link to="/" className="home-btn">Back to Home</Link>
      </div>
    </div>
  );
}
