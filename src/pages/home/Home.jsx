import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useProduct } from "../../hooks/useProduct";
import { api } from "../../services/api";
import "./Home.css";

const bannerSlides = [
  {
    image: "/assets/banner/banner.jpg",
    tag: "New Arrivals",
    title: "Shop Smarter, Live Better",
    text: "Discover top-quality products at unbeatable prices.",
  },
  {
    image: "/assets/banner/banner2.avif",
    tag: "Flash Sale",
    title: "Mega Sale - Up to 70% Off",
    text: "Limited-time deals across every category.",
  },
  
  {
    image: "/assets/banner/banner3.jpg",
    tag: "Best Picks",
    title: "Fresh Finds For Your Home",
    text: "Browse useful products with a simple shopping experience.",
  },
];

const categoryTiles = [
  { name: "Beauty", slug: "beauty-products", image: "/assets/categories/Beauty.webp" },
  { name: "Electronics", slug: "electronics", image: "/assets/categories/electronics.jpg" },
  { name: "Fashion", slug: "fashion", image: "/assets/categories/fashion.jpg" },
  { name: "Home & Kitchen", slug: "home-&-kitchen", image: "/assets/categories/home.jpeg" },
  { name: "Mobiles", slug: "mobiles",image:"/assets/categories/mobile.png" },
  { name: "Sports", slug: "sports", image: "/assets/categories/sports.png"},
  { name: "Books", slug: "books", image:"/assets/categories/book.png" },
  { name: "Toys", slug: "toys", image:"/assets/categories/toy.png" },
];

const promoCards = [
  {
    title: "Smart Essentials",
    label: "Electronics",
    text: "Audio, devices, and everyday tech",
    link: "/category/electronics",
    tone: "orange",
  },
  {
    title: "Modern Wardrobe",
    label: "Fashion",
    text: "Comfortable picks for daily wear",
    link: "/category/fashion",
    tone: "teal",
  },
  {
    title: "Beauty Shelf",
    label: "Beauty",
    text: "Skincare and grooming favorites",
    link: "/category/beauty-products",
    tone: "navy",
  },
];

const categoryBrowseLink = (slug) => `/category/${slug}?hideFilters=true`;

const serviceItems = [
  { title: "Free Shipping", text: "On orders above Rs. 499", icon: "FS" },
  { title: "Easy Returns", text: "7-day hassle-free", icon: "ER" },
  { title: "Secure Payments", text: "100% protected", icon: "SP" },
  { title: "24/7 Support", text: "Always here to help", icon: "24" },
];

export default function Home() {
  const { products, loading } = useProduct();
  const [wishlistIds, setWishlistIds] = useState([]);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % bannerSlides.length);
    }, 4500);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadWishlist = async () => {
      try {
        const res = await api.get("/wishlist/read");
        const list = Array.isArray(res) ? res : res?.wishlist ?? [];
        setWishlistIds(list.map((item) => String(item.productId)));
      } catch {
        setWishlistIds([]);
      }
    };

    loadWishlist();
  }, []);

  const featuredProducts = useMemo(() => {
    const list = Array.isArray(products) ? products : [];
    return list.slice(0, 8);
  }, [products]);

  const toggleWishlist = async (productId) => {
    const pid = Number(productId);
    if (!pid) return;

    try {
      if (wishlistIds.includes(String(pid))) {
        await api.del(`/wishlist/delete/${pid}`);
        setWishlistIds((prev) => prev.filter((id) => id !== String(pid)));
      } else {
        await api.post("/wishlist/create", { productId: pid });
        setWishlistIds((prev) => [...prev, String(pid)]);
      }
    } catch (err) {
      alert(err?.message || "Please login as customer to use wishlist");
    }
  };

  const slide = bannerSlides[activeSlide];

  const renderStars = (rating) => {
    const rounded = Math.round(Number(rating || 0));
    return "★★★★★".split("").map((star, index) => (
      <span key={index} className={index < rounded ? "filled" : ""}>
        {star}
      </span>
    ));
  };

  return (
    <main className="home-page">
      <section
        className="home-hero-slider"
        style={{ backgroundImage: `url(${slide.image})` }}
      >
        <div className="home-hero-overlay" />
        <div className="home-hero-copy">
          <span className="home-hero-pill">{slide.tag}</span>
          <h1>{slide.title}</h1>
          <p>{slide.text}</p>
          <div className="home-hero-actions">
            <Link to="/products" className="home-shop-btn">
              Shop Now
            </Link>
            <Link to="/products" className="home-deal-btn">
              View Deals
            </Link>
          </div>
        </div>

        <div className="home-hero-badges">
          <span>Free Delivery</span>
          <span>Easy Returns</span>
          <span>Secure Pay</span>
        </div>

        <div className="home-slide-dots">
          {bannerSlides.map((item, index) => (
            <button
              key={item.title}
              type="button"
              className={index === activeSlide ? "active" : ""}
              onClick={() => setActiveSlide(index)}
              aria-label={`Show banner ${index + 1}`}
            />
          ))}
        </div>
      </section>

      <section className="home-service-row">
        {serviceItems.map((item) => (
          <div key={item.title} className="home-service-item">
            <span>{item.icon}</span>
            <div>
              <strong>{item.title}</strong>
              <p>{item.text}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="home-wide-section home-category-section">
        <div className="home-section-title-row">
          <h2>Shop by Category</h2>
          <Link to="/products">See All &rarr;</Link>
        </div>

        <div className="home-category-row">
          {categoryTiles.map((category) => (
            <Link
              key={category.name}
              to={categoryBrowseLink(category.slug)}
              className="home-round-category"
            >
              {category.image ? (
                <img src={category.image} alt={category.name} />
              ) : (
                <span className="home-category-fallback">{category.fallback}</span>
              )}
              <strong>{category.name}</strong>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-promo-grid" aria-label="Curated collections">
        {promoCards.map((promo) => (
          <Link
            key={promo.title}
            to={`${promo.link}?hideFilters=true`}
            className={`home-promo-card ${promo.tone}`}
          >
            <span>{promo.label}</span>
            <h3>{promo.title}</h3>
            <p>{promo.text}</p>
            <strong>Shop Now &rarr;</strong>
          </Link>
        ))}
      </section>

      <section className="home-wide-section">
        <div className="home-section-title-row">
          <h2>Featured Products</h2>
          <Link to="/products">View All &rarr;</Link>
        </div>

        {loading ? (
          <div className="home-featured-grid">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="home-featured-card loading-card" />
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="home-empty-state">No products available right now.</div>
        ) : (
          <div className="home-featured-grid">
            {featuredProducts.map((product) => {
              const isWishlisted = wishlistIds.includes(String(product.id));
              const rating = Number(product.avgRating || 0);
              const reviewCount = Number(product.numReviews || 0);

              return (
                <article key={product.id} className="home-featured-card">
                  <button
                    type="button"
                    className={`home-heart-btn ${isWishlisted ? "active" : ""}`}
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    {isWishlisted ? "♥" : "♡"}
                  </button>
                  <Link to={`/products/${product.id}`}>
                    <div className="home-product-photo">
                      <img
                        src={
                          product.image
                            ? `http://localhost:5000${product.image}`
                            : "/placeholder.png"
                        }
                        alt={product.name}
                      />
                    </div>
                    <p className="home-product-brand">{product.brand || "No Brand"}</p>
                    <h3>{product.name}</h3>
                    <p className="home-product-price">
                      &#8377;{Number(product.price || 0).toLocaleString()}
                    </p>
                    <p className="home-product-rating">
                      <span className="home-stars">{renderStars(rating)}</span>
                      <span>({reviewCount})</span>
                    </p>
                  </Link>
                </article>
              );
            })}
          </div>
        )}

        <div className="home-browse-row">
          <Link to="/products">Browse All Products</Link>
        </div>
      </section>

      <section className="home-newsletter">
        <div>
          <h2>Get Exclusive Deals</h2>
          <p>Subscribe and be the first to know about sales, new arrivals, and more.</p>
        </div>
        <form>
          <input type="email" placeholder="Enter your email..." />
          <button type="button">Subscribe</button>
        </form>
      </section>
    </main>
  );
}
