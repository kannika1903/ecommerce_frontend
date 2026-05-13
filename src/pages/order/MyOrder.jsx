// src/pages/order/MyOrders.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import "./MyOrder.css";

export default function MyOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await api.get("/orders/my-orders");
      setOrders(data.orders || []);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancel = async (orderId) => {
    if (!window.confirm("Cancel this order?")) return;

    try {
      setCancellingId(orderId);
      const updated = await api.put(`/orders/update/${orderId}`, {
        status: "CANCELED",
      });
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? updated.order : order))
      );
    } catch {
      alert("Failed to cancel");
    } finally {
      setCancellingId(null);
    }
  };

  const renderHero = (count) => (
    <section className="orders-hero">
      <div>
        <span>Order history</span>
        <h2>My Orders</h2>
        <p>
          {user?.name
            ? `${user.name}'s purchases and delivery updates.`
            : "Track all your purchases and delivery updates in one place."}
        </p>
      </div>
      <strong>{count} {count === 1 ? "order" : "orders"}</strong>
    </section>
  );

  if (loading) {
    return (
      <main className="my-orders-page">
        <div className="orders-state-card">Loading your orders...</div>
      </main>
    );
  }

  if (!orders.length) {
    return (
      <main className="my-orders-page">
        {renderHero(0)}
        <section className="orders-state-card">
          <h3>No orders found yet</h3>
          <p>Start shopping to place your first order.</p>
          <Link to="/products">Browse Products</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="my-orders-page">
      {renderHero(orders.length)}

      <div className="orders-list">
        {orders.map((order) => {
          const status = order.status || "PENDING";
          const statusClass = status.toLowerCase().replace(/_/g, "_");
          const total = order.totalPrice?.toFixed
            ? order.totalPrice.toFixed(2)
            : order.totalPrice;

          return (
            <article className="order-card" key={order.id}>
              <div className="order-card-header">
                <div className="order-id-block">
                  <span className="order-id-label">Order ID</span>
                  <span className="order-id-value">#{order.id}</span>
                </div>

                <span className={`order-status-badge status-${statusClass}`}>
                  {status.replace(/_/g, " ")}
                </span>
              </div>

              <div className="order-main">
                <div className="order-main-item">
                  <span className="order-main-label">Total</span>
                  <span className="order-main-value">Rs. {total}</span>
                </div>

                <div className="order-main-item">
                  <span className="order-main-label">Placed for</span>
                  <span className="order-main-value">{user?.name || "You"}</span>
                </div>

                <div className="order-main-item">
                  <span className="order-main-label">Payment</span>
                  <span className="order-main-value">
                    {order.paymentStatus || "N/A"}
                  </span>
                </div>
              </div>

              <div className="order-actions">
                <Link to={`/order-details/${order.id}`} className="details-btn">
                  View details
                </Link>

                {(status === "PENDING" || status === "CONFIRMED") && (
                  <button
                    type="button"
                    onClick={() => handleCancel(order.id)}
                    disabled={cancellingId === order.id}
                    className="cancel-btn"
                  >
                    {cancellingId === order.id ? "Cancelling..." : "Cancel order"}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
