import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import { api } from "../../services/api";
import "./OrdersPage.css";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch all orders (Admin)
  useEffect(() => {
    async function fetchOrders() {
      setLoading(true);
      setError(null);
      try {
        const data = await api.get("/orders/all");
        setOrders(data.orders || []);
      } catch (err) {
        console.error(err);
        setError(err.message || "Failed to fetch orders.");
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, []);

  // Update order status
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const res = await api.put(`/orders/update/${id}`, { status: newStatus });
      setOrders((prev) =>
        prev.map((o) =>
          o.id === id ? { ...o, status: res.order.status } : o
        )
      );
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Update failed.");
    }
  };

  // Delete order
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this order?")) return;
    try {
      await api.del(`/orders/delete/${id}`);
      setOrders((prev) => prev.filter((o) => o.id !== id));
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Delete failed.");
    }
  };

  return (
    <AdminLayout>
      <div className="orders-page">
        <h1>Orders</h1>

        {loading && <p className="orders-info">Loading orders...</p>}
        {error && <p className="orders-error">{error}</p>}

        {!loading && !error && (
          <div className="orders-card">
            <div className="orders-card-header">
              <h2>All Orders</h2>
              <span>{orders.length} total orders</span>
            </div>

            <div className="orders-table-wrapper">
              <table className="orders-table">
              <thead>
  <tr>
    <th>ID</th>
    <th>User</th>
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
                        <td>{order.user?.name || "N/A"}</td>
                        <td>₹{order.totalPrice}</td>

                        {/* STATUS COLUMN */}
                        <td>
                          <div className="status-cell">
                            <span
                              className={`order-status status-${order.status}`}
                            >
                              {order.status.replace(/_/g, " ")}
                            </span>
                          </div>
                        </td>

                        {/* CHANGE COLUMN */}
                        <td>
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleUpdateStatus(order.id, e.target.value)
                            }
                            className="status-select"
                          >
                            <option value="PENDING">Pending</option>
                            <option value="CONFIRMED">Confirmed</option>
                            <option value="PROCESSING">Processing</option>
                            <option value="IN_TRANSIT">In transit</option>
                            <option value="OUT_FOR_DELIVERY">
                              Out for delivery
                            </option>
                            <option value="DELIVERED">Delivered</option>
                            <option value="CANCELED">Canceled</option>
                          </select>
                        </td>

                        {/* PAYMENT COLUMN */}
                        <td>
                          <span
                            className={`payment-badge payment-${order.paymentStatus}`}
                          >
                            {order.paymentStatus}
                          </span>
                        </td>

                        {/* ACTIONS */}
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
    </AdminLayout>
  );
}
