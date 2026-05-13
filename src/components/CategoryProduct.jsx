import React, { useEffect, useState, useCallback } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { api } from "../services/api";
import ProductCard from "./Productcart";
import FilterSidebar from "./FilterSidebar";
import { CATEGORY_FILTERS } from "../config/categoryFilters";
import { parseFiltersFromURL, updateFilterInURL } from "../utils/filterUtils";
import "./CategoryProduct.css";

export default function CategoryProducts() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const pathParts = location.pathname
    .split("/")
    .filter((p) => p && p !== "category");
  const categorySlug = pathParts[pathParts.length - 1] || "";
  const fullCategoryPath = pathParts.join("/");

  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState({});
  const [category, setCategory] = useState(null);

  const getCategoryKey = (path) => {
    if (CATEGORY_FILTERS[path]) return path;
    if (CATEGORY_FILTERS[categorySlug]) return categorySlug;
    const matchedKey = Object.keys(CATEGORY_FILTERS).find((key) =>
      path.includes(key)
    );
    return matchedKey || "fashion";
  };

  const categoryKey = getCategoryKey(fullCategoryPath);
  const allowedFilters = CATEGORY_FILTERS[categoryKey] || [];
  const hideFilters = searchParams.get("hideFilters") === "true";
  const selectedFilters = parseFiltersFromURL(searchParams);

  const fetchProducts = useCallback(async () => {
    try {
      const apiParams = new URLSearchParams(searchParams);
      apiParams.delete("hideFilters");
      const queryString = apiParams.toString();
      const url = `/products/category/${categorySlug}${
        queryString ? `?${queryString}` : ""
      }`;
      const res = await api.get(url);

      const finalFilters = {};

      allowedFilters.forEach((f) => {
        if (f === "price") {
          // Price comes from variants
          const prices = res.products.flatMap((p) =>
            p.variants.map((v) => v.price || 0)
          );
          finalFilters[f] = {
            min: Math.min(...prices, 0),
            max: Math.max(...prices, 1000),
          };
        } else if (f === "rating") {
          finalFilters[f] = [1, 2, 3, 4, 5];
        } else if (f === "availability") {
          finalFilters[f] = ["inStock"];
        }
        else if (f === "brand") {
          // Brand is at product level, not variant
          finalFilters[f] = [...new Set(res.products.map((p) => p.brand).filter(Boolean))];
        }  else {
          // Variant attributes
          finalFilters[f] = [
            ...new Set(
              res.products
                .flatMap((p) => p.variants.map((v) => v[f]))
                .filter(Boolean)
            ),
          ];
        }
      });

      setProducts(res.products || []);
      setFilters(finalFilters);
      setCategory(res.category || null);
    } catch (err) {
      console.error(err);
      setProducts([]);
      setFilters({});
    }
  }, [categorySlug, searchParams, allowedFilters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleFilterChange = (key, value) => {
    const newParams = updateFilterInURL(key, value, searchParams);
    setSearchParams(newParams);
  };

  return (
    <div className="category-page">
      {category && <h1>{category.name}</h1>}

      <div className={`category-content ${hideFilters ? "no-filters" : ""}`}>
        {!hideFilters && (
          <FilterSidebar
            filters={filters}
            selectedFilters={selectedFilters}
            onFilterChange={handleFilterChange}
            allowedFilters={allowedFilters}
          />
        )}

        <div className="category-products">
          {products.length === 0 ? (
            <p>No products found</p>
          ) : (
            <div className="products-grid">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
