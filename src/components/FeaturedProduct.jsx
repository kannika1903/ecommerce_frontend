// src/components/FeaturedProducts.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import "./FeaturedProducts.css";

export default function FeaturedProducts({ limit = 6 }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get(`/products/read?limit=${limit}`);
        setProducts(Array.isArray(data?.products) ? data.products : []);
      } catch (err) {
        console.error("Failed to fetch featured products", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [limit]);

  if (loading) return <p>Loading featured products...</p>;

  return (
    <div className="featured-products">
      <h2>Featured Products</h2>

      <div className="featured-products-grid">
        {products.map((product) => {
          const rating = product.rating || 0;
          const reviews = product.reviews || 0;

          return (
            <div
              key={product.id}
              className="featured-product-card"
              onClick={() => navigate(`/products/${product.id}`)}
              style={{ cursor: "pointer" }}
            >
              <img
                src={
                  product.image
                    ? `http://localhost:5000${product.image}`
                    : "/placeholder.png"
                }
                alt={product.name}
                className="product-img"
              />

              {/* ✅ BRAND */}
              <p className="brand">{product.brand || "No Brand"}</p>

              {/* ✅ PRODUCT NAME */}
              <p className="product-name">{product.name}</p>

              {/* ✅ RATING */}
              <p className="rating">
                ⭐ {Number(rating).toFixed(1)}
                <span>({reviews} reviews)</span>
              </p>

              {/* ✅ PRICE */}
              <p className="price">₹{Number(product.price).toFixed(0)}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
