import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import AdminLayout from "../../layouts/AdminLayout";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    products: 0,
    categories: 0,
    orders: 0,
    latestOrders: [],
    loading: true
  });

  const fetchAdminStats = async () => {
    try {
      setStats(prev => ({...prev, loading: true}));
      
      const [usersRes, productsRes, categoriesRes, ordersRes] = await Promise.all([
        api.get("/admin/users"),
        api.get("/products/read"),
        api.get("/category/read"),
        api.get("/orders/all"),
      ]);

      const usersCount = (usersRes?.users && usersRes.users.length) || usersRes?.total || usersRes?.count || 0;
      const productsCount = productsRes?.total ?? (productsRes?.products?.length ?? 0);
      const categoriesCount = categoriesRes?.categories?.length ?? 0;
      const ordersCount = ordersRes?.total ?? (ordersRes?.orders?.length ?? 0);
      const latestOrders = ordersRes?.orders?.slice(0, 5) ?? [];

      setStats({
        users: usersCount,
        products: productsCount,
        categories: categoriesCount,
        orders: ordersCount,
        latestOrders,
        loading: false
      });
    } catch (err) {
      console.error("Admin Dashboard Error:", err);
      setStats(prev => ({...prev, loading: false}));
    }
  };

  useEffect(() => {
    fetchAdminStats();
  }, []);

  if (stats.loading) {
    return (
      <AdminLayout>
        <div className="admin-dashboard">
          <div className="loading-skeleton">
            <div className="skeleton-grid">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="skeleton-card"></div>
              ))}
            </div>
            <div className="skeleton-table"></div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="admin-dashboard">
        <div className="dashboard-header">
          <div>
            <h1 className="admin-title">Dashboard Overview</h1>
            <p className="subtitle">Welcome back! Here's what's happening with your store.</p>
          </div>
          <div className="header-actions">
            <button className="refresh-btn" onClick={fetchAdminStats}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M23 4v6h-2V7.07L14.93 10.4a7.94 7.94 0 0 1-2.27 1.32l-.73.23A4.5 4.5 0 0 0 7.28 18a4.49 4.49 0 0 1-2.73-.91l-1.96-1.36a7.98 7.98 0 0 0 1.23 10.38c.85.34 1.79.52 2.73.52a8 8 0 0 0 8-8c0-1.27-.25-2.49-.71-3.6l.82-.41c.56.28 1.14.48 1.74.59l.73.23a7.94 7.94 0 0 0 2.27-1.32L21 12.93V10h2v4H23z" fill="currentColor"/>
              </svg>
              Refresh
            </button>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card users">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <h3>Total Users</h3>
              <p className="stat-number">{stats.users.toLocaleString()}</p>
              <span className="stat-change positive">+12.5%</span>
            </div>
          </div>
          <div className="stat-card products">
            <div className="stat-icon">📦</div>
            <div className="stat-content">
              <h3>Total Products</h3>
              <p className="stat-number">{stats.products.toLocaleString()}</p>
              <span className="stat-change positive">+8.2%</span>
            </div>
          </div>
          <div className="stat-card categories">
            <div className="stat-icon">📂</div>
            <div className="stat-content">
              <h3>Categories</h3>
              <p className="stat-number">{stats.categories}</p>
              <span className="stat-change neutral">+0%</span>
            </div>
          </div>
          <div className="stat-card orders">
            <div className="stat-icon">🛒</div>
            <div className="stat-content">
              <h3>Total Orders</h3>
              <p className="stat-number">{stats.orders.toLocaleString()}</p>
              <span className="stat-change positive">+23.1%</span>
            </div>
          </div>
        </div>

        <div className="dashboard-content">
          <h2 className="section-title">Recent Orders</h2>
          
          <div className="orders-table-container">
            <table className="orders-table">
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
                {stats.latestOrders.length > 0 ? (
                  stats.latestOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <span className="order-id">#{order.id}</span>
                      </td>
                      <td>
                        <div className="customer-info">
                          <div className="customer-avatar">
                            {order.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <span>{order.user?.name || order.user?.email || 'N/A'}</span>
                        </div>
                      </td>
                      <td>₹{parseFloat(order.totalPrice || 0).toLocaleString()}</td>
                      <td>
                        <span className={`status-badge status-${order.status?.toLowerCase() || 'pending'}`}>
                          {order.status || 'Pending'}
                        </span>
                      </td>
                      <td>
                        <span className={`payment-badge payment-${order.paymentStatus?.toLowerCase() || 'pending'}`}>
                          {order.paymentStatus || 'Pending'}
                        </span>
                      </td>
                      <td>{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}</td>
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
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
