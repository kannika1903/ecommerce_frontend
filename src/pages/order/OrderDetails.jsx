import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../../services/api";
import "./OrderDetails.css";

export default function OrderDetails() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelLoading, setCancelLoading] = useState(false);

  // Review UI states
  const [reviewModal, setReviewModal] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  // Fetch logged-in user reviews for this order
  const [userReviews, setUserReviews] = useState([]); // array of productIds already reviewed

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const data = await api.get(`/orders/${orderId}`);
      setOrder(data.order);

      // Extract productIds of already reviewed items
      const reviewsRes = await api.get("/review/user"); // returns all reviews of user
      const reviewedProductIds = reviewsRes.reviews.map(r => r.product.id);
      setUserReviews(reviewedProductIds);
    } catch (err) {
      console.error("Failed to fetch order:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;

    try {
      setCancelLoading(true);
      await api.put(`/orders/update/${orderId}`, { status: "CANCELED" });
      setOrder((prev) => ({ ...prev, status: "CANCELED" }));
      alert("Order cancelled successfully!");
    } catch (err) {
      console.error("Cancel failed:", err);
      alert("Cancel failed");
    } finally {
      setCancelLoading(false);
    }
  };

  // ⭐ Open Review Box
  const openReviewBox = (product) => {
    setCurrentProduct(product);
    setRating(0);
    setComment("");
    setReviewModal(true);
  };

  // ⭐ Submit Review
  const submitReview = async () => {
    if (!rating) return alert("Select a rating");

    try {
      await api.post(`/review/create/${currentProduct.id}`, {
        rating,
        comment,
      });

      alert("Review submitted!");
      setReviewModal(false);

      // Add this productId to userReviews to hide the button immediately
      setUserReviews((prev) => [...prev, currentProduct.id]);
    } catch (err) {
      const msg = err.response?.data?.message;

      if (msg === "You already reviewed this product") {
        alert("You already reviewed this product ⭐");
        setReviewModal(false);
        setUserReviews((prev) => [...prev, currentProduct.id]);
        return;
      }

      console.error("Review failed:", err);
      alert(msg || "Failed to submit review");
    }
  };

  useEffect(() => {
    fetchOrder();
  }, []);

  if (loading) return <p>Loading order...</p>;
  if (!order) return <p>Order not found</p>;

  const cancellable = ["PENDING", "CONFIRMED"].includes(order.status);
  const canReview = order.status === "DELIVERED";

  return (
    <div className="order-details-page">
      <h2>Order Details</h2>

      <div className="order-box">
        <p><strong>Order ID:</strong> #{order.id}</p>
        <p><strong>Status:</strong> {order.status}</p>
        <p><strong>Payment:</strong> {order.paymentStatus}</p>
        <p><strong>Total:</strong> ₹{order.totalPrice}</p>

        <h3>Delivery Address</h3>
        <p>{order.address}</p>

        <h3>Items</h3>
        <div className="items-list">
          {order.orderItems.map((item) => {
            const product = item.variant?.product;
            if (!product) return null;

            const alreadyReviewed = userReviews.includes(product.id);

            return (
              <div className="item-row" key={item.id}>
                <img
                  src={`http://localhost:5000${product.image}`}
                  alt={product.name}
                />

                <div className="item-info">
                  <p><strong>{product.name}</strong></p>
                  <p>₹{item.price} × {item.qty}</p>

                  {/* ⭐ Review Button */}
                  {canReview && !alreadyReviewed && (
                    <button
                      className="review-btn"
                      onClick={() => openReviewBox(product)}
                    >
                      Write Review ⭐
                    </button>
                  )}

                  {canReview && alreadyReviewed && (
                    <p className="already-reviewed">⭐ Already Reviewed</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="order-actions">
          {cancellable && (
            <button
              onClick={handleCancel}
              disabled={cancelLoading}
              className="cancel-btn"
            >
              {cancelLoading ? "Cancelling..." : "Cancel Order"}
            </button>
          )}

          <Link to="/my-orders" className="back-btn">← Back to My Orders</Link>
        </div>
      </div>

      {/* ⭐ REVIEW MODAL */}
      {reviewModal && (
        <div className="review-modal">
          <div className="modal-content">
            <h3>Review: {currentProduct.name}</h3>

            {/* Rating */}
            <div className="rating-stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={star <= rating ? "star selected" : "star"}
                  onClick={() => setRating(star)}
                >
                  ★
                </span>
              ))}
            </div>

            {/* Comment */}
            <textarea
              placeholder="Write your review..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            <button onClick={submitReview} className="submit-review-btn">
              Submit Review
            </button>

            <button className="close-modal" onClick={() => setReviewModal(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
