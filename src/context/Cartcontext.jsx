// src/context/CartContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import { api } from "../services/api";
import { useAuth } from "./AuthContext";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  /* ================= FETCH CART ================= */
  const fetchCart = async () => {
    try {
      if (!user || user.role !== "Customer") return;

      const res = await api.get("/cart/read");
      setCartItems(res.cart?.cartItems || []);
    } catch (err) {
      console.error("Fetch cart failed", err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= ADD TO CART (VARIANT) ================= */
  const addToCart = async (variantId, quantity = 1) => {
    try {
      if (!user || user.role !== "Customer") return;

      const res = await api.post("/cart/create", { variantId, quantity });
      setCartItems(res.cart?.cartItems || []);
      return res;
    } catch (err) {
      console.error("Add to cart failed", err);
      throw err;
    }
  };

  /* ================= UPDATE QTY ================= */
  const updateQty = async (cartItemId, quantity) => {
    if (quantity < 1) return;

    try {
      if (!user || user.role !== "Customer") return;

      const res = await api.put(`/cart/update/${cartItemId}`, { quantity });
      setCartItems(res.cart?.cartItems || []);
    } catch (err) {
      console.error("Update qty failed", err);
    }
  };

  /* ================= REMOVE ITEM ================= */
  const removeItem = async (cartItemId) => {
    try {
      if (!user || user.role !== "Customer") return;

      const res = await api.del(`/cart/delete/${cartItemId}`);
      setCartItems(res.cart?.cartItems || []);
    } catch (err) {
      console.error("Remove item failed", err);
    }
  };

  /* ================= CHECKOUT ================= */
  const checkoutCart = async (address, paymentMethod) => {
    if (!user || user.role !== "Customer") return;

    try {
      if (paymentMethod === "COD") {
        const res = await api.post("/orders/create", { address, paymentMethod });
        setCartItems([]);
        return res.order;
      } else {
        const res = await api.post("/orders/create-stripe-session", {
          address,
          paymentMethod,
        });
        return res;
      }
    } catch (err) {
      console.error("Checkout failed", err);
    }
  };

  useEffect(() => {
    if (user?.role === "Customer") {
      fetchCart();
    } else {
      setCartItems([]);
      setLoading(false);
    }
    // eslint-disable-next-line
  }, [user]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        fetchCart,
        addToCart,
        updateQty,
        removeItem,
        checkoutCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
