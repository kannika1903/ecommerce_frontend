import React, { useEffect, useState } from "react";
import SellerLayout from "../../layouts/SellerLayout";
import { api } from "../../services/api";
import "./SellerDashboard.css";

export default function SellerDashboard() {
  const [stats, setStats] = useState({
    products: 0,
    orders: 0,
    revenue: 0,
    recentOrders: [],
  });

  useEffect(() => {
    async function load() {
      try {
        const response = await api.get("/orders/seller/dashboard");
        console.log("Dashboard Response:", response);
        setStats(response.stats);
      } catch (err) {
        console.error("Failed to load dashboard stats:", err);
      }
    }
    load();
  }, []);

  return (
    <SellerLayout>
      <h1>Seller Dashboard</h1>

      {/* ===== DASHBOARD CARDS ===== */}
      <div className="dash-container">
        <div className="dash-card dash-products">
          <div className="dash-icon">📦</div>
          <div className="dash-title">Total Products</div>
          <div className="dash-value">{stats.products}</div>
        </div>

        <div className="dash-card dash-orders">
          <div className="dash-icon">🛒</div>
          <div className="dash-title">Total Orders</div>
          <div className="dash-value">{stats.orders}</div>
        </div>

        <div className="dash-card dash-revenue">
          <div className="dash-icon">💰</div>
          <div className="dash-title">Revenue</div>
          <div className="dash-value">₹{stats.revenue}</div>
        </div>
      </div>

      {/* ===== RECENT ORDERS ===== */}
      <div className="section-box">
        <h2>🕒 Recent Orders</h2>

        <div className="dash-table-container">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {stats.recentOrders && stats.recentOrders.length > 0 ? (
                stats.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="order-id">#{order.id}</td>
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
                      <span className={`status-badge status-${order.status?.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </td>

                    <td>
                      <span className={`payment-badge payment-${order.paymentStatus?.toLowerCase()}`}>
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td>{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "N/A"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="no-data">
                    No recent orders found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </SellerLayout>
  );
}
