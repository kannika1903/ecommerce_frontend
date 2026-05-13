import React from "react";
import { formatFilterLabel } from "../utils/filterUtils";
import "./FilterSidebar.css";

export default function FilterSidebar({
  filters,
  selectedFilters,
  onFilterChange,
  allowedFilters,
}) {
  const handleChange = (key, value) => onFilterChange(key, value);

  const renderFilter = (filterKey) => {
    const filterValues = filters[filterKey];
    if (!filterValues) return null;

    const selectedValue = selectedFilters[filterKey];

    // Price filter
    if (filterKey === "price") {
      const minPrice = selectedFilters.minPrice || filterValues.min || 0;
      const maxPrice = selectedFilters.maxPrice || filterValues.max || 1000;
      return (
        <div key={filterKey} className="filter-group">
          <label className="filter-label">{formatFilterLabel(filterKey)}</label>
          <div className="price-range">
            <input
              type="number"
              value={minPrice}
              min={filterValues.min || 0}
              max={filterValues.max || 1000}
              placeholder="Min"
              onChange={(e) => handleChange("minPrice", e.target.value || null)}
            />
            <span>-</span>
            <input
              type="number"
              value={maxPrice}
              min={filterValues.min || 0}
              max={filterValues.max || 1000}
              placeholder="Max"
              onChange={(e) => handleChange("maxPrice", e.target.value || null)}
            />
          </div>
          <div className="price-display">
            ₹{(filterValues.min || 0).toLocaleString()} - ₹{(filterValues.max || 1000).toLocaleString()}
          </div>
        </div>
      );
    }

    // Availability
    if (filterKey === "availability") {
      return (
        <div key={filterKey} className="filter-group">
          <label className="filter-label">{formatFilterLabel(filterKey)}</label>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={selectedFilters.inStock === "true"}
              onChange={(e) => handleChange("inStock", e.target.checked ? "true" : null)}
            />
            In Stock
          </label>
        </div>
      );
    }

    // Rating
    if (filterKey === "rating") {
      return (
        <div key={filterKey} className="filter-group">
          <label className="filter-label">{formatFilterLabel(filterKey)}</label>
          <select
            value={selectedFilters.minRating || ""}
            onChange={(e) => handleChange("minRating", e.target.value || null)}
          >
            <option value="">All Ratings</option>
            <option value="4">4+ Stars</option>
            <option value="3">3+ Stars</option>
            <option value="2">2+ Stars</option>
            <option value="1">1+ Stars</option>
          </select>
        </div>
      );
    }

    // Dropdown filters
    return (
      <div key={filterKey} className="filter-group">
        <label className="filter-label">{formatFilterLabel(filterKey)}</label>
        <select
          value={selectedValue || ""}
          onChange={(e) => handleChange(filterKey, e.target.value || null)}
        >
          <option value="">All {formatFilterLabel(filterKey)}</option>
          {Array.isArray(filterValues) &&
            filterValues.map((val) => (
              <option key={val} value={val}>
                {val}
              </option>
            ))}
        </select>
      </div>
    );
  };

  return (
    <aside className="filter-sidebar">
      <div className="filters-section">
        <div className="filters-header">
          <h2>Filters</h2>
          {Object.keys(selectedFilters).some((k) => selectedFilters[k]) && (
            <button
              className="clear-filters-btn"
              onClick={() =>
                Object.keys(selectedFilters).forEach((k) => handleChange(k, null))
              }
            >
              Clear All
            </button>
          )}
        </div>

        <div className="filters-content">
          {allowedFilters.map((filterKey) => renderFilter(filterKey))}
        </div>
      </div>
    </aside>
  );
}
