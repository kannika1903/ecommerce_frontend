import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Footer.css";

export default function Footer() {
  const year = new Date().getFullYear();
  const { user } = useAuth();
  const userRole = user?.role?.name || user?.role;
  const isCustomer = userRole === "Customer";
  const isLoggedIn = Boolean(user);

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            Home
          </Link>
          <p>Quality products, simple shopping, and reliable service.</p>
        </div>

        <div className="footer-links">
          <div>
            <h3>Shop</h3>
            <Link to="/">Home</Link>
            <Link to="/products">All Products</Link>
            {isCustomer && <Link to="/wishlist">Wishlist</Link>}
            {isCustomer && <Link to="/cart">Cart</Link>}
          </div>

          <div>
            <h3>Account</h3>
            {!isLoggedIn && <Link to="/login">Login</Link>}
            {!isLoggedIn && <Link to="/register">Register</Link>}
            {isCustomer && <Link to="/profile">Profile</Link>}
            {isCustomer && <Link to="/my-orders">My Orders</Link>}
            {userRole === "Admin" && <Link to="/admin/dashboard">Admin Panel</Link>}
            {userRole === "Seller" && <Link to="/seller/dashboard">Seller Panel</Link>}
          </div>

          <div>
            <h3>Company</h3>
            <Link to="/about">About Us</Link>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/returns">Returns</Link>
          </div>

          <div>
            <h3>Support</h3>
            <span>Email: support@example.com</span>
            <span>Phone: +91 98765 43210</span>
            <span>Mon - Sat, 9:00 AM - 6:00 PM</span>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>Copyright {year} Ecommerce Store. All rights reserved.</span>
      </div>
    </footer>
  );
}
