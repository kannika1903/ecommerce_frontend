import React, { useEffect, useState } from "react";
import SellerLayout from "../../layouts/SellerLayout";
import { api } from "../../services/api";
import "./SellerOrder.css";

export default function SellerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const response = await api.get("/orders/seller");
      setOrders(response.orders || []);
    } catch {
      setError("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/update/${orderId}`, { status: newStatus });
      loadOrders();
    } catch {
      alert("Failed to update status");
    }
  };

  const handleDelete = async (orderId) => {
    if (!window.confirm("Are you sure you want to delete this order?")) return;
    try {
      await api.del(`/orders/delete/${orderId}`);
      setOrders((prev) => prev.filter((order) => order.id !== orderId));
    } catch {
      alert("Failed to delete order");
    }
  };

  return (
    <SellerLayout>
      <div className="orders-page">
        <h1>Orders</h1>

        {loading && <p className="orders-info">Loading orders...</p>}
        {error && <p className="orders-error">{error}</p>}

        {!loading && !error && (
          <div className="orders-card">
            <div className="orders-card-header">
              <h2>My Orders</h2>
              <span>{orders.length} total orders</span>
            </div>

            <div className="orders-table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Change</th>
                    <th>Payment</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.length > 0 ? (
                    orders.map((order) => (
                      <tr key={order.id}>
                        <td>#{order.id}</td>

                        <td>
                          <div className="customer-info">
                            <div className="customer-avatar">
                              {order.user?.name?.charAt(0)?.toUpperCase() || "G"}
                            </div>
                            <span>{order.user?.name || "Guest"}</span>
                          </div>
                        </td>

                        <td>₹{order.totalPrice}</td>

                        <td>
                          <div className="status-cell">
                            <span className={`order-status status-${order.status}`}>
                              {order.status?.replace(/_/g, " ")}
                            </span>
                          </div>
                        </td>

                        <td>
                          <select
                            value={order.status}
                            onChange={(e) => updateStatus(order.id, e.target.value)}
                            className="status-select"
                          >
                            <option value="PENDING">Pending</option>
                            <option value="CONFIRMED">Confirmed</option>
                            <option value="PROCESSING">Processing</option>
                            <option value="IN_TRANSIT">In transit</option>
                            <option value="OUT_FOR_DELIVERY">Out for delivery</option>
                            <option value="DELIVERED">Delivered</option>
                            <option value="CANCELED">Canceled</option>
                          </select>
                        </td>

                        <td>
                          <span className={`payment-badge payment-${order.paymentStatus}`}>
                            {order.paymentStatus}
                          </span>
                        </td>

                        <td>
                          <button
                            className="delete-btn"
                            onClick={() => handleDelete(order.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="orders-empty">
                        No orders found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </SellerLayout>
  );
}
