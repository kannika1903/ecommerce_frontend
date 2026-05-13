import React, { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { useCart } from "../../context/CartContext.jsx";
import { api } from "../../services/api";
import "./ProductDetails.css";

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [showReviews, setShowReviews] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState("");

  const [selectedVariant, setSelectedVariant] = useState(null);
  const [variantSelections, setVariantSelections] = useState({});

  const [previewType, setPreviewType] = useState("image"); // "image" | "video"
const [selectedVideo, setSelectedVideo] = useState(null);


  // ✅ Selected image for preview
  const [selectedImage, setSelectedImage] = useState(null);

  // ================= FETCH PRODUCT =================
  const fetchProduct = async () => {
    try {
      const data = await api.get(`/products/read/${id}`);
      setProduct(data);

      // Default variant
      if (data.variants && data.variants.length > 0) {
        const firstActive =
          data.variants.find((v) => v.isActive) || data.variants[0];

        setSelectedVariant(firstActive);

        // Initialize selections
        const initialSelections = {};
        if (firstActive.color) initialSelections.color = firstActive.color;
        if (firstActive.ram) initialSelections.ram = firstActive.ram;
        if (firstActive.storage)
          initialSelections.storage = firstActive.storage;
        if (firstActive.size) initialSelections.size = firstActive.size;

        setVariantSelections(initialSelections);
      }

      // Default image
      const defaultImg = data.image || data.images?.[0] || null;
      setSelectedImage(defaultImg);

      fetchSimilar(data.categoryId, data.id);
    } catch (err) {
      console.error("Failed to load product", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSimilar = async (categoryId, currentId) => {
    try {
      const all = await api.get("/products/read");
      const filtered = all.products
        .filter((p) => p.categoryId === categoryId && p.id !== currentId)
        .slice(0, 6);
      setSimilar(filtered);
    } catch {
      console.error("Failed to load similar products");
    }
  };

  // ================= LOAD PRODUCT + WISHLIST =================
  useEffect(() => {
    const loadWishlist = async () => {
      try {
        const res = await api.get("/wishlist/read");
        setWishlistIds(res.map((item) => item.productId));
      } catch {
        setWishlistIds([]);
      }
    };

    fetchProduct();
    loadWishlist();
  }, [id]);

  // ================= VARIANT ATTRIBUTES =================
  const variantAttributes = useMemo(() => {
    if (!product?.variants) return {};

    const attributes = {};
    const activeVariants = product.variants.filter((v) => v.isActive);

    const commonAttrs = [
      "color",
      "ram",
      "storage",
      "size",
      "material",
      "volume",
      "skinType",
    ];

    const categoryAttrs = {
      laptop: ["processorGen", "ramType", "screenSize", "weight", "touchScreen"],
      mobile: [
        "networkType",
        "os",
        "batteryCapacity",
        "simType",
        "screenSize",
      ],
      mobiles: [
        "networkType",
        "os",
        "batteryCapacity",
        "simType",
        "screenSize",
      ],
      fashion: ["fabric", "pattern", "sleeveType"],
      books: ["language", "binding"],
      sports: ["size", "material", "weight"],
      toys: ["size", "material", "weight"],
      "home-kitchen": ["liter", "Dishwashersafe", "Style", "packOf"],
      beauty: ["volume", "skinType"],
    };

    const categorySlug = product.category?.slug || "";
    const allAttrs = [...commonAttrs, ...(categoryAttrs[categorySlug] || [])];

    allAttrs.forEach((attr) => {
      const values = new Set();
      activeVariants.forEach((variant) => {
        if (variant[attr] !== null && variant[attr] !== undefined) {
          values.add(variant[attr]);
        }
      });

      if (values.size > 0) {
        attributes[attr] = Array.from(values).sort();
      }
    });

    return attributes;
  }, [product]);

  // ================= FIND MATCHING VARIANT =================
  useEffect(() => {
    if (!product?.variants) return;

    const activeVariants = product.variants.filter((v) => v.isActive);
    if (activeVariants.length === 0) return;

    const matchingVariant = activeVariants.find((variant) => {
      return Object.keys(variantSelections).every((key) => {
        const selectedValue = variantSelections[key];
        if (!selectedValue) return true;
        return variant[key] === selectedValue;
      });
    });

    if (matchingVariant) {
      setSelectedVariant(matchingVariant);

      if (matchingVariant.image) {
        setSelectedImage(matchingVariant.image);
      }
    }
  }, [variantSelections, product]);

  const handleVariantChange = (attribute, value) => {
    setVariantSelections((prev) => ({
      ...prev,
      [attribute]: value || null,
    }));
  };

  // ================= MULTIPLE IMAGES (HOOK MUST BE HERE) =================
  const galleryImages = useMemo(() => {
    if (!product) return [];

    const imgs = [];

    // main image
    if (product.image) imgs.push(product.image);

    // images array (ProductImage model)
    if (product.images?.length) {
      product.images.forEach((imgObj) => {
        const imgUrl = imgObj?.url || imgObj; // supports both formats
        if (imgUrl && !imgs.includes(imgUrl)) imgs.push(imgUrl);
      });
    }

    // variant image first
    if (selectedVariant?.image && !imgs.includes(selectedVariant.image)) {
      imgs.unshift(selectedVariant.image);
    }

    return imgs;
  }, [product, selectedVariant]);

  // ================= DISPLAY IMAGE =================
  const displayImage =
    selectedImage ||
    selectedVariant?.image ||
    product?.image ||
    product?.images?.[0]?.url ||
    product?.images?.[0] ||
    "";

  // ================= WISHLIST =================
  const toggleWishlist = async () => {
    if (!product) return;

    try {
      if (wishlistIds.includes(product.id)) {
        await api.del(`/wishlist/delete/${product.id}`);
        setWishlistIds((prev) => prev.filter((pid) => pid !== product.id));
      } else {
        await api.post("/wishlist/create", { productId: product.id });
        setWishlistIds((prev) => [...prev, product.id]);
      }
    } catch {
      alert("Please login as customer to use wishlist");
    }
  };

  // ================= ADD TO CART =================
  const handleAddToCart = async () => {
    if (!product || !selectedVariant) return;

    try {
      await addToCart(selectedVariant.id, 1);
      alert("Product added to cart!");
    } catch (err) {
      console.error(err);
      alert("Failed to add product to cart");
    }
  };

  const openReviews = async () => {
    if (!product) return;

    setShowReviews(true);
    setReviewsLoading(true);
    setReviewsError("");

    try {
      const res = await api.get(`/review/read/${product.id}`);
      setReviews(res.reviews || []);
    } catch (err) {
      console.error("Failed to load reviews", err);
      setReviews([]);
      setReviewsError(err.message || "Failed to load customer reviews");
    } finally {
      setReviewsLoading(false);
    }
  };

  // ================= SAFE RETURNS (AFTER ALL HOOKS) =================
  if (loading) return <p className="loading">Loading...</p>;
  if (!product) return <p className="error">Product not found</p>;

  const isWishlisted = wishlistIds.includes(product.id);
  const currentPrice = selectedVariant?.price || 0;
  const currentStock = selectedVariant?.stock || 0;
  const currentSku = selectedVariant?.sku || "";
  const avgRating = Number(product.avgRating || 0);
  const roundedRating = Math.round(avgRating);
  const reviewCount = Number(product.numReviews || 0);

  return (
    <>
      <div className="product-details">
      {/* LEFT */}
<div className="left">
  <div className="pd-gallery">

    {/* THUMBNAILS COLUMN */}
    <div className="pd-thumbs-vertical">

      {/* IMAGE THUMBNAILS */}
      {galleryImages.map((img, index) => (
        <button
          key={`img-${index}`}
          type="button"
          className={`pd-thumb-v ${
            previewType === "image" && selectedImage === img ? "active" : ""
          }`}
          onClick={() => {
            setPreviewType("image");
            setSelectedImage(img);
            setSelectedVideo(null);
          }}
        >
          <img src={`http://localhost:5000${img}`} alt="thumb" />
        </button>
      ))}

      {/* VIDEO THUMBNAILS */}
      {product.videos?.map((v) => (
        <button
          key={`vid-${v.id}`}
          type="button"
          className={`pd-thumb-v video-thumb ${
            previewType === "video" && selectedVideo?.id === v.id ? "active" : ""
          }`}
          onClick={() => {
            setPreviewType("video");
            setSelectedVideo(v);
          }}
        >
          <div className="video-icon">▶</div>
        </button>
      ))}
    </div>

    {/* BIG PREVIEW */}
    <div className="pd-big-wrapper">

      {/* IF IMAGE */}
      {previewType === "image" && (
        <img
          src={`http://localhost:5000${displayImage}`}
          alt={product.name}
          className="big-img"
        />
      )}

      {/* IF VIDEO */}
      {previewType === "video" && selectedVideo && (
        <>
          {selectedVideo.url.includes("youtube.com/embed/") ? (
            <iframe
              src={selectedVideo.url}
              title="video"
              allowFullScreen
              className="big-video"
            />
          ) : (
            <video controls className="big-video">
              <source
                src={
                  selectedVideo.url.startsWith("/uploads/videos/")
                    ? `http://localhost:5000${selectedVideo.url}`
                    : selectedVideo.url
                }
              />
            </video>
          )}
        </>
      )}

    </div>
  </div>
</div>


        {/* RIGHT */}
        <div className="right">
          <div className="title-row">
            <h2>{product.name}</h2>

            <button
              className={`pd-wishlist ${isWishlisted ? "active" : ""}`}
              onClick={toggleWishlist}
            >
              ♥
            </button>
          </div>

          <p className="price">₹{currentPrice.toLocaleString()}</p>

          <button
            type="button"
            className="rating clickable"
            onClick={openReviews}
            aria-label="Show customer reviews"
          >
            <span className="review-star-filled">{"★".repeat(roundedRating)}</span>
            <span className="review-star-empty">{"★".repeat(5 - roundedRating)}</span>
            <span>
              {avgRating.toFixed(1)} / 5 ({reviewCount} reviews)
            </span>
          </button>

          <p className="desc">{product.description}</p>

          {/* Variant Selectors */}
          {Object.keys(variantAttributes).length > 0 && (
            <div className="variant-selectors">
              {Object.entries(variantAttributes).map(([attr, values]) => (
                <div key={attr} className="variant-selector-group">
                  <label className="variant-label">
                    {attr.charAt(0).toUpperCase() +
                      attr.slice(1).replace(/([A-Z])/g, " $1")}
                    :
                  </label>

                  <select
                    value={variantSelections[attr] || ""}
                    onChange={(e) => handleVariantChange(attr, e.target.value)}
                    className="variant-select"
                  >
                    <option value="">Select {attr}</option>
                    {values.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}

          {/* Stock + SKU */}
          <div className="product-info">
            <p className="stock">
              {currentStock > 0 ? `${currentStock} in stock` : "Out of stock"}
            </p>
            {currentSku && <p className="sku">SKU: {currentSku}</p>}
          </div>

          <button
            className="add-btn"
            disabled={currentStock === 0}
            onClick={handleAddToCart}
          >
            Add to Cart
          </button>
        </div>
      </div>

      {/* Similar */}
      <div className="similar-section">
        <h3>Similar Products</h3>

        <div className="similar-grid">
          {similar.map((item) => (
            <Link
              to={`/products/${item.id}`}
              key={item.id}
              className="similar-card"
            >
              <img
                src={`http://localhost:5000${item.image}`}
                alt={item.name}
              />
              <p className="title">{item.name}</p>
              <p className="price">₹{(item.price || 0).toLocaleString()}</p>
            </Link>
          ))}
        </div>
      </div>

      {showReviews && (
        <div className="reviews-overlay" onClick={() => setShowReviews(false)}>
          <div className="reviews-section" onClick={(e) => e.stopPropagation()}>
            <div className="reviews-header">
              <h3>Customer Reviews</h3>
              <button
                type="button"
                className="reviews-close-btn"
                onClick={() => setShowReviews(false)}
                aria-label="Close customer reviews"
              >
                x
              </button>
            </div>

            {reviewsLoading && <p>Loading reviews...</p>}
            {reviewsError && <p className="reviews-error">{reviewsError}</p>}
            {!reviewsLoading && !reviewsError && reviews.length === 0 && (
              <p>No reviews yet.</p>
            )}

            <div className="reviews-grid">
              {reviews.map((review) => (
                <div className="review-card" key={review.id}>
                  <div className="review-header">
                    <strong>{review.user?.name || "Customer"}</strong>
                    <span className="review-stars">{review.rating} / 5</span>
                  </div>
                  <p className="review-comment">
                    {review.comment || "No comment added."}
                  </p>
                  {review.createdAt && (
                    <p className="review-date">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
