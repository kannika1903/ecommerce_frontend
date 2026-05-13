import { Link } from "react-router-dom";
import { FiHome, FiUsers, FiBox, FiShoppingCart, FiTag } from "react-icons/fi";
import "./AdminSidebar.css";

export default function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <h2 className="admin-logo">Admin</h2>
      <nav className="admin-nav">
        <Link to="/admin/dashboard"><FiHome className="sidebar-icon" /> Dashboard</Link>
        <Link to="/admin/users"><FiUsers className="sidebar-icon" /> Users</Link>
        <Link to="/admin/categories"><FiTag className="sidebar-icon" /> Categories</Link>
        <Link to="/admin/products"><FiBox className="sidebar-icon" /> Products</Link>
      
        <Link to="/admin/orders"><FiShoppingCart className="sidebar-icon" /> Orders</Link>

        
      </nav>
    </aside>
  );
}
