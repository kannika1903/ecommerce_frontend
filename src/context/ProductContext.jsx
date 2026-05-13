import { createContext, useState, useEffect } from "react";
import { api } from "../services/api";

export const ProductContext = createContext();

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    try {
      const data = await api.get("/products/read");
      setProducts(data?.products ?? []);
    } catch (err) {
      console.error("Failed to load products", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // API Functions
  const getProductById = (id) => api.get(`/products/read/${id}`);
  const addProduct = (formData) => api.postForm("/products/create", formData);
  const updateProduct = (id, formData) =>
    api.putForm(`/products/update/${id}`, formData);
  const deleteProduct = (id) => api.del(`/products/delete/${id}`);

  return (
    <ProductContext.Provider
      value={{
        products,
        loading,
        fetchProducts,
        getProductById,
        addProduct,
        updateProduct,
        deleteProduct,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}
