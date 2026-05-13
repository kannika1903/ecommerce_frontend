// Utility functions for managing filters and URL query parameters

/**
 * Parse URL search params into filter object
 */
export const parseFiltersFromURL = (searchParams) => {
  const filters = {};
  
  // Get all filter keys from URL
  for (const [key, value] of searchParams.entries()) {
    if (key === 'page' || key === 'sort' || key === 'q') continue;
    
    // Handle array values (comma-separated)
    if (value.includes(',')) {
      filters[key] = value.split(',').map(v => v.trim());
    } else {
      filters[key] = value;
    }
  }
  
  return filters;
};

/**
 * Build URL search params from filter object
 */
export const buildFiltersToURL = (filters, existingParams = {}) => {
  const params = new URLSearchParams();
  
  // Add existing params (page, sort, q, etc.)
  Object.entries(existingParams).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      params.set(key, value);
    }
  });
  
  // Add filter params
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      if (Array.isArray(value)) {
        params.set(key, value.join(','));
      } else {
        params.set(key, String(value));
      }
    }
  });
  
  return params;
};

/**
 * Update a single filter in URL
 */
export const updateFilterInURL = (key, value, currentSearchParams) => {
  const params = new URLSearchParams(currentSearchParams);
  
  if (value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) {
    params.delete(key);
  } else {
    if (Array.isArray(value)) {
      params.set(key, value.join(','));
    } else {
      params.set(key, String(value));
    }
  }
  
  // Reset page to 1 when filters change
  params.set('page', '1');
  
  return params;
};

/**
 * Clear all filters from URL
 */
export const clearFiltersFromURL = (currentSearchParams) => {
  const params = new URLSearchParams(currentSearchParams);
  
  // Keep only non-filter params
  const keepParams = ['page', 'sort', 'q', 'category'];
  const newParams = new URLSearchParams();
  
  keepParams.forEach(key => {
    if (params.has(key)) {
      newParams.set(key, params.get(key));
    }
  });
  
  return newParams;
};

/**
 * Format filter label for display
 */
export const formatFilterLabel = (key) => {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim();
};
