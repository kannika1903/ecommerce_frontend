import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useLocation } from "react-router-dom";

import Home from "./pages/home/Home";
import Login from "./pages/auth/Login";
import Logout from "./pages/auth/Logout";
import Register from "./pages/auth/Register";
import ProductList from "./pages/products/ProductList";
import ProductDetails from "./pages/products/ProductDetails";
import CategoryProducts from "./components/CategoryProduct";
import CartPage from "./pages/cart/CartPage";
import Checkout from "./pages/order/Checkout";
import MyOrders from "./pages/order/MyOrder";
import OrderSuccess from "./pages/order/OrderSuccess";
import OrderDetails from "./pages/order/OrderDetails";
import OrderCancel from "./pages/order/OrderCancel";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AdminDashboard from "./pages/admin/AdminDashboard";
import UsersPage from "./pages/admin/UsersPage";
import AdminProducts from "./pages/admin/ProductsPage";
import ProductVariantsPage from "./pages/admin/ProductVariantsPage";

import AdminOrders from "./pages/admin/OrdersPage";
import CategoriesPage from "./pages/admin/CategoriesPage";
import SearchResults from "./components/SearchResult";


// Seller pages
import SellerDashboard from "./pages/Seller/SellerDashboard";
import SellerProducts from "./pages/Seller/SellerProducts";
import ProductVariant from "./pages/Seller/Productvariant";

import SellerOrders from "./pages/Seller/SellerOrders";
import ProtectedRoute from "./components/ProtectedRoute";
import Profile from "./pages/profile/profile";

import MyReviews from "./pages/order/MyReview";
import Wishlist from "./pages/products/Wishlist";
import ProductVideosPage from "./pages/admin/ProductVideoPage";
import InfoPage from "./pages/static/InfoPage";




import { ProductProvider } from "./context/ProductContext";

export default function App() {
  const location = useLocation();
  const isPanelPage =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/seller");

  return (
    // ⭐ WRAP APP WITH PRODUCT PROVIDER
    <ProductProvider>
      <>
        <Navbar />

        <div style={{ padding: "1rem" }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<ProductList />} />
            <Route path="/products/:id" element={<ProductDetails />} />
            <Route path="/cart" element={<CartPage />} />

            <Route path="/login" element={<Login />} />
            <Route path="/logout" element={<Logout />} />
            <Route path="/register" element={<Register />} />
            <Route path="/about" element={<InfoPage type="about" />} />
            <Route path="/privacy-policy" element={<InfoPage type="privacy" />} />
            <Route path="/terms" element={<InfoPage type="terms" />} />
            <Route path="/returns" element={<InfoPage type="returns" />} />
            <Route path="/category/*" element={<CategoryProducts />} />

            <Route path="/search" element={<SearchResults />}/>
            
            <Route path="/wishlist" element={<ProtectedRoute role="Customer"><Wishlist /></ProtectedRoute>} />

            {/* Protected Normal User */}
            <Route path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            

            {/* Admin Only */}
            <Route path="/admin"
              element={
                <ProtectedRoute adminOnly={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="/checkout"
              element={
                <ProtectedRoute>
                  <Checkout />
                </ProtectedRoute>
              }
            />

            <Route path="/order-success/:orderId"
              element={
                <ProtectedRoute>
                   <OrderSuccess />
                </ProtectedRoute>
             }
           />

           <Route path="/order-details/:orderId"    
             element={
               <ProtectedRoute>
                 <OrderDetails />
               </ProtectedRoute>
            }
           />

           <Route path="/order-cancel/:orderId"
             element={
               <ProtectedRoute>
                  <OrderCancel />
               </ProtectedRoute>
             }
          />
          <Route path="/my-orders" element={
              <ProtectedRoute>
                 <MyOrders />
              </ProtectedRoute>
          }
         />

<Route path="/customer/my-reviews" element={<ProtectedRoute><MyReviews /></ProtectedRoute>} />


         {/* Admin */}
         <Route path="/admin/dashboard" element={<ProtectedRoute role="Admin"><AdminDashboard/></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute role="Admin"><UsersPage/></ProtectedRoute>} />
            <Route path="/admin/products" element={<ProtectedRoute role="Admin"><AdminProducts/></ProtectedRoute>} />
            <Route path="/admin/products/:productId/variants" element={<ProtectedRoute role="Admin"><ProductVariantsPage /></ProtectedRoute>}/>

            <Route path="/admin/orders" element={<ProtectedRoute role="Admin"><AdminOrders/></ProtectedRoute>} />
            <Route path="/admin/categories" element={<ProtectedRoute role="Admin"><CategoriesPage/></ProtectedRoute>} />
            <Route path="/admin/products/:id/videos" element={<ProtectedRoute role="Admin"><ProductVideosPage /></ProtectedRoute>} />

            {/* Seller */}
            <Route path="/seller/dashboard" element={<ProtectedRoute role="Seller"><SellerDashboard/></ProtectedRoute>} />
            <Route path="/seller/products" element={<ProtectedRoute role="Seller"><SellerProducts/></ProtectedRoute>} />
            <Route path="/seller/products/:productId/variants" element={<ProtectedRoute role="Seller"><ProductVariantsPage /></ProtectedRoute>}/>
            
            
            <Route path="/seller/orders" element={<ProtectedRoute role="Seller"><SellerOrders/></ProtectedRoute>} />




            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        {!isPanelPage && <Footer />}
      </>
    </ProductProvider>
  );
}
