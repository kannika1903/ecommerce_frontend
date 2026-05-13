import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../services/api";
import ProductCard from "../components/Productcart";
import FilterSidebar from "../components/FilterSidebar";
import { updateFilterInURL, parseFiltersFromURL } from "../utils/filterUtils";
import "./SearchResults.css";

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("search") || "";

  const [products, setProducts] = useState([]);
  const [related, setRelated] = useState([]);

  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);

  // ✅ selectedFilters from URL
  const selectedFilters = useMemo(() => {
    return parseFiltersFromURL(searchParams);
  }, [searchParams]);

  // ✅ Allowed filters (basic common filters)
  const allowedFilters = useMemo(() => {
    return ["brand", "price", "rating", "availability", "color", "size", "material"];
  }, []);

  // ✅ Handle filter change
  const handleFilterChange = (key, value) => {
    const newParams = updateFilterInURL(key, value, searchParams);
    setSearchParams(newParams);
  };

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);

        // Build query string from URL params
        const qs = searchParams.toString();

        // IMPORTANT: backend must support filters
        const data = await api.get(`/products/search?${qs}`);

        setProducts(data.products || []);
        setRelated(data.related || []);
        setFilters(data.filters || {});
      } catch (err) {
        console.error(err);
        setProducts([]);
        setRelated([]);
        setFilters({});
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [searchParams]);

  return (
    <div className="search-layout">
      {/* LEFT SIDEBAR */}
      <FilterSidebar
        filters={filters}
        selectedFilters={selectedFilters}
        onFilterChange={handleFilterChange}
        allowedFilters={allowedFilters}
      />

      {/* RIGHT CONTENT */}
      <div className="search-page">
        <h2>
          Search Results for:{" "}
          <span style={{ color: "blue" }}>{query}</span>
        </h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <>
            {/* Search Results */}
            <div className="product-grid">
              {products.length === 0 ? (
                <p>No products found.</p>
              ) : (
                products.map((p) => <ProductCard key={p.id} product={p} />)
              )}
            </div>

            {/* Related Products */}
            {related.length > 0 && (
              <>
                <h3 style={{ marginTop: "40px" }}>Related Products</h3>
                <div className="product-grid">
                  {related.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
