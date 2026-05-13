// Navbar.jsx (FINAL)
import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiUser, FiShoppingCart, FiHeart } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import CategoryMenu from "./CategoryMenu.jsx";

import "./Navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartItems } = useCart();
  const navigate = useNavigate();

  const [accountDropdown, setAccountDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const accountRef = useRef(null);

  useEffect(() => {
    const closeAccountMenu = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setAccountDropdown(false);
      }
    };

    document.addEventListener("mousedown", closeAccountMenu);
    return () => document.removeEventListener("mousedown", closeAccountMenu);
  }, []);

  const onLogout = () => {
    logout();
    setAccountDropdown(false);
    navigate("/logout", { replace: true });
  };

  const handleSearch = () => {
    if (searchTerm.trim()) {
      navigate(`/search?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchTerm("");
    }
  };

  return (
    <header className="navbar">
      {/* LEFT */}
      <div className="navbar-left">
        <Link to="/" className="navbar-logo">Home</Link>
        <Link to="/products" className="navbar-link">All Products</Link>
        
        <CategoryMenu/>
      </div>

      {/* CENTER */}
      <div className="navbar-center">
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          className="navbar-search-input"
        />
        <button onClick={handleSearch} className="navbar-search-btn">
          Search
        </button>
      </div>

      {/* RIGHT */}
      <div className="navbar-right">

        {/* ACCOUNT */}
       {/* ACCOUNT - FIXED SINGLE WRAPPER */}
<div 
  className="navbar-account-wrapper"  // NEW WRAPPER
  ref={accountRef}
>
  {user ? (
    <>
      <button
        type="button"
        className="user-greeting"
        onClick={() => setAccountDropdown((open) => !open)}
        aria-expanded={accountDropdown}
        aria-haspopup="menu"
      >
        <FiUser className="nav-icon" />
        Hello, {user.name}
      </button>

      <div className={`account-dropdown ${accountDropdown ? "show" : ""}`} role="menu">
        {user.role === "Customer" && (
          <>
            <Link to="/profile" onClick={() => setAccountDropdown(false)}>Profile</Link>
            <Link to="/my-orders" onClick={() => setAccountDropdown(false)}>My Orders</Link>
            <Link to="/customer/my-reviews" onClick={() => setAccountDropdown(false)}>My Reviews</Link>
          </>
        )}
        {user.role === "Admin" && (
          <Link to="/admin/dashboard" onClick={() => setAccountDropdown(false)}>Admin Panel</Link>
        )}
        {user.role === "Seller" && (
          <Link to="/seller/dashboard" onClick={() => setAccountDropdown(false)}>Seller Panel</Link>
        )}
        <button onClick={onLogout}>Logout</button>
      </div>
    </>
  ) : (
    <Link to="/login" className="user-greeting">Login</Link>
  )}
</div>


        {/* ❤️ WISHLIST (Customer only) */}
        {user?.role === "Customer" && (
          <div className="navbar-wishlist">
            <Link to="/wishlist" title="My Wishlist">
              <FiHeart className="nav-icon" />
            </Link>
          </div>
        )}

        {/* 🛒 CART */}
        {user?.role === "Customer" && (
          <div className="navbar-cart">
            <Link to="/cart">
              <FiShoppingCart className="nav-icon" />
              <span>Cart</span>
              {cartItems?.length > 0 && (
                <span className="cart-count">{cartItems.length}</span>
              )}
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
