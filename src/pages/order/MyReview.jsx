// src/pages/customer/MyReviews.jsx
import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import "./MyReview.css";

export default function MyReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit modal states
  const [editModal, setEditModal] = useState(false);
  const [editData, setEditData] = useState({ id: "", rating: 1, comment: "" });

  const fetchMyReviews = async () => {
    try {
      const res = await api.get(`/review/user`);
      setReviews(res.reviews || []);
    } catch (err) {
      console.error("Failed to fetch reviews", err);
    } finally {
      setLoading(false);
    }
  };

  const deleteReview = async (id) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
  
    try {
      const res = await api.del(`/review/delete/${id}`);
      console.log("Delete response:", res.data); // Check backend response
      setReviews((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error("Delete failed", err.response?.data || err.message);
    }
  };
  
  // Open edit modal
  const openEditModal = (review) => {
    setEditData({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
    });
    setEditModal(true);
  };

  // Save edited review
  const saveEdit = async () => {
    try {
      await api.put(`/review/update/${editData.id}`, {
        rating: editData.rating,
        comment: editData.comment,
      });

      // Update list
      setReviews((prev) =>
        prev.map((r) =>
          r.id === editData.id
            ? { ...r, rating: editData.rating, comment: editData.comment }
            : r
        )
      );

      setEditModal(false);
    } catch (err) {
      console.error("Edit failed", err);
    }
  };

  useEffect(() => {
    fetchMyReviews();
  }, []);

  if (loading) return <p className="loading">Loading your reviews...</p>;
  if (reviews.length === 0)
    return <p className="no-reviews">You haven't written any reviews yet.</p>;

  return (
    <div className="my-reviews-page">
      <h2 className="page-title">My Reviews</h2>

      <div className="reviews-list">
        {reviews.map((r) => (
          <div className="review-card" key={r.id}>
            {/* Product section */}
            <div className="review-product">
              <img
                src={`http://localhost:5000${r.product?.image}`}
                alt={r.product?.name}
                className="product-image"
              />
              <div className="product-info">
                <p className="product-name">{r.product?.name}</p>
                <p className="review-date">
                  {new Date(r.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Review content */}
            <div className="review-content">
              <div className="stars">{"⭐".repeat(r.rating)}</div>
              <p className="review-comment">{r.comment}</p>
            </div>

            {/* Buttons */}
            <div className="review-actions">
              <button
                className="edit-btn"
                onClick={() => openEditModal(r)}
              >
                Edit
              </button>
              <button
                className="delete-btn"
                onClick={() => deleteReview(r.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ===========================
    EDIT MODAL POPUP (NEW)
=============================== */}
{editModal && (
  <div className="review-edit-overlay">
    <div className="review-edit-box">

      <h2 className="edit-title">Edit Your Review</h2>

      {/* Star Rating */}
      <div className="edit-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`star-icon ${editData.rating >= star ? "active" : ""}`}
            onClick={() =>
              setEditData({ ...editData, rating: star })
            }
          >
            ★
          </span>
        ))}
      </div>

      {/* Comment Box */}
      <textarea
        className="edit-textarea"
        placeholder="Write your updated review here…"
        value={editData.comment}
        onChange={(e) =>
          setEditData({ ...editData, comment: e.target.value })
        }
      />

      {/* Buttons */}
      <div className="edit-buttons">
        <button className="save-review-btn" onClick={saveEdit}>
          Save Changes
        </button>
        <button
          className="cancel-review-btn"
          onClick={() => setEditModal(false)}
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}

    </div>
  );
}
