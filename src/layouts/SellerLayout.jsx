import React from "react";
import SellerSidebar from "../components/SellerSidebar";
import "./SellerLayout.css";

export default function SellerLayout({ children }) {
  return (
    <div className="seller-container">
      {/* Sidebar */}
      <SellerSidebar />

      {/* Main Content */}
      <main className="seller-content">
        {children}
      </main>
    </div>
  );
}
