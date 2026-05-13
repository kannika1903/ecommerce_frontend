import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../../services/api";
import "./OrderSuccess.css";

export default function OrderSuccess() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = async () => {
    try {
      const data = await api.get(`/orders/${orderId}`);
      setOrder(data.order);
    } catch (err) {
      console.error("Failed to fetch order:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, []);

  if (loading) return <div className="order-loading">Loading order...</div>;
  if (!order) return <div className="order-error">Order not found</div>;

  return (
    <div className="order-success-container">

      <div className="order-card">
        <h2>🎉 Order Confirmed!</h2>

        <p className="order-id">Order ID: #{order.id}</p>
        <p className="order-status">
          Payment Status: <span>{order.paymentStatus}</span>
        </p>

        <h3>🛒 Items</h3>
        <div className="items-list">
        {order.orderItems.map((item) => (
  <div key={item.id} className="item-row">
    <img
      src={`http://localhost:5000${item.image}`}
      alt={item.name}
    />
    <div>
      <p>{item.name}</p>
      <p>₹{item.price} × {item.qty}</p>
    </div>
  </div>
))}

        </div>

        <h3>📦 Delivery Address</h3>
        <p className="delivery-address">{order.address}</p>

        <h3 className="total-amount">
          Total Amount: <span>₹{order.totalPrice}</span>
        </h3>

        <Link to="/" className="continue-btn">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
