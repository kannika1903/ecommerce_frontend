import { Link } from "react-router-dom";
import { FiHome, FiBox, FiPlusCircle, FiShoppingCart } from "react-icons/fi";
import "./SellerSidebar.css";

export default function SellerSidebar() {
  return (
    <aside className="seller-sidebar">
      <h2 className="seller-logo">Seller Panel</h2>
      <nav className="seller-nav">
        <Link to="/seller/dashboard"><FiHome className="sidebar-icon" /> Dashboard</Link>
        <Link to="/seller/products"><FiBox className="sidebar-icon" /> My Products</Link>
       
        <Link to="/seller/orders"><FiShoppingCart className="sidebar-icon" /> Orders</Link>
      </nav>
    </aside>
  );
}
