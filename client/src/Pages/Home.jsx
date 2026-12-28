import React, { useEffect, useState } from "react";
import Navbar from "../Component/Navbar";
import Footer from "../Component/Footer";
import bg from "../assets/hero-banner.jpg";
import book1 from "../assets/book1.webp";
import { Link } from "react-router-dom";

const Home = () => {
  const [products, setProducts] = useState([]);

  const fetchData = async () => {
    try {
      const response = await fetch("http://localhost:5000/getProducts");
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      } else {
        console.error("Failed to fetch products");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const comboProduct = products.find(
    (p) =>
      p.pname?.toLowerCase().includes("combo") ||
      p.pimg?.includes("combo")
  );
  const gtaProduct = products.find(
    (p) =>
      p.pname?.toLowerCase().includes("gta") &&
      !p.pname?.toLowerCase().includes("combo")
  );
  const ps5Product = products.find(
    (p) =>
      p.pname?.toLowerCase().includes("playstation") &&
      !p.pname?.toLowerCase().includes("combo")
  );

  return (
    <>
      <Navbar />

      {/* Hero Banner */}
      <section className="hero-banner-section">
        <div className="container">
          <div className="hero-image-wrapper">
            <img src={bg} alt="GameKart Gaming Store" className="hero-banner-img" />
            <div className="hero-content">
              <span className="eyebrow">Next-Gen Gaming Store</span>
              <h1>Level Up Your Gaming Experience.</h1>
              <p>
                Explore next-gen consoles, pro controllers, high-performance
                accessories, and top-tier games in one seamless store.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/Product" className="btn-hero-primary">
                  Browse Gear
                </Link>
                <Link
                  to={comboProduct ? `/prodDetail/${comboProduct._id}` : "#deals-spotlight"}
                  className="btn-hero-combo"
                >
                  <span role="img" aria-label="fire">🔥</span> GTA VI + PS5 Combo
                </Link>
              </div>
              <div className="hero-highlights mt-4">
                <span>Next-Gen Gear</span>
                <span>Fast Dispatch</span>
                <span>Pro Gamer Choice</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SPECIAL DEALS SPOTLIGHT: GTA 6 & PS5 OFFERS */}
      <section id="deals-spotlight" className="deals-spotlight-section">
        <div className="container">
          <div className="deal-countdown-banner">
            <div className="banner-text">
              <i className="fa-solid fa-fire-flame-curved"></i>
              <span>EXCLUSIVE SPOTLIGHT: GRAND THEFT AUTO VI &amp; PS5 NEXT-GEN OFFERS</span>
            </div>
            <div className="countdown-box">
              <span className="small text-uppercase text-light me-1">Limited Deal:</span>
              <span className="countdown-segment">02d</span> :
              <span className="countdown-segment">14h</span> :
              <span className="countdown-segment">38m</span> :
              <span className="countdown-segment">19s</span>
            </div>
          </div>

          <div className="section-header text-center mb-4">
            <p className="section-kicker">Special Launch Offers &amp; Bundles</p>
            <h2 className="section-title">Grand Theft Auto VI &amp; PlayStation 5 Deals</h2>
            <p className="section-subtitle">
              Choose standalone gear or save massive value with the official PS5 + GTA VI Next-Gen Combo Bundle.
            </p>
            <div className="section-divider-line mx-auto"></div>
          </div>

          <div className="row g-4 align-items-stretch">
            {/* 1. PS5 Console Only Deal */}
            <div className="col-12 col-lg-4">
              <div className="deal-card">
                <span className="deal-card-badge badge-console">Console Deal</span>
                <span className="deal-card-save-pill">Save &#8377;2,000</span>

                <div className="deal-card-img-wrap">
                  <img
                    src="http://localhost:5000/uploads/console-ps5.jpg"
                    alt="PlayStation 5 Console"
                    onError={(e) => {
                      e.target.src = book1;
                    }}
                  />
                </div>

                <div className="deal-card-body">
                  <h3 className="deal-card-title">PlayStation 5 Console (Disc Edition)</h3>
                  <p className="deal-card-desc">
                    PlayStation 5 with 1TB ultra-fast SSD, 4K 120Hz output, ray tracing, and DualSense controller.
                  </p>

                  <ul className="deal-card-features">
                    <li><i className="fa-solid fa-check"></i> Ultra-Fast 1TB Custom SSD</li>
                    <li><i className="fa-solid fa-check"></i> 4K 120FPS HDR Gaming</li>
                    <li><i className="fa-solid fa-check"></i> DualSense Adaptive Triggers</li>
                    <li><i className="fa-solid fa-check"></i> 100% GTA 6 Ready</li>
                  </ul>

                  <div className="deal-price-row mt-auto">
                    <span className="deal-price-current">&#8377;47,999</span>
                    <span className="deal-price-original">&#8377;49,999</span>
                  </div>

                  {ps5Product ? (
                    <Link
                      to={`/prodDetail/${ps5Product._id}`}
                      className="btn btn-outline-primary rounded-3 w-100 py-2 fw-bold"
                    >
                      View PS5 Offer
                    </Link>
                  ) : (
                    <Link to="/Product" className="btn btn-outline-primary rounded-3 w-100 py-2 fw-bold">
                      View In Catalog
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* 2. PS5 + GTA 6 Mega Combo Bundle (HIGHLIGHTED) */}
            <div className="col-12 col-lg-4">
              <div className="deal-card deal-card-highlight">
                <span className="deal-card-badge badge-combo">⭐ MEGA COMBO (BEST VALUE)</span>
                <span className="deal-card-save-pill fw-bold">SAVE &#8377;5,000</span>

                <div className="deal-card-img-wrap" style={{ background: "#FAF5FF" }}>
                  <img
                    src="http://localhost:5000/uploads/ps5-gta6-combo.jpg"
                    alt="PS5 and GTA 6 Mega Combo"
                    onError={(e) => {
                      e.target.src = book1;
                    }}
                  />
                </div>

                <div className="deal-card-body">
                  <h3 className="deal-card-title text-primary">
                    PlayStation 5 + GTA VI Next-Gen Combo Bundle
                  </h3>
                  <p className="deal-card-desc">
                    The ultimate gaming bundle: Sony PS5 Slim 1TB Console + Grand Theft Auto VI Day-One Disc Edition + Vice City Decals.
                  </p>

                  <ul className="deal-card-features">
                    <li><i className="fa-solid fa-star text-warning"></i> <strong>PS5 Console (1TB SSD)</strong></li>
                    <li><i className="fa-solid fa-star text-warning"></i> <strong>GTA VI Day-One Physical Edition Disc</strong></li>
                    <li><i className="fa-solid fa-check"></i> Vice City Neon Custom Controller Skin</li>
                    <li><i className="fa-solid fa-check"></i> $1,000,000 In-Game Vice City Bonus Cash</li>
                    <li><i className="fa-solid fa-truck-fast text-primary"></i> Free Express Insured Delivery</li>
                  </ul>

                  <div className="deal-price-row mt-auto">
                    <span className="deal-price-current fs-3 text-primary">&#8377;52,999</span>
                    <span className="deal-price-original fs-6">&#8377;57,999</span>
                    <span className="badge bg-danger text-white ms-auto">9% OFF</span>
                  </div>

                  {comboProduct ? (
                    <Link
                      to={`/prodDetail/${comboProduct._id}`}
                      className="btn btn-primary rounded-3 w-100 py-2 fw-bold shadow-sm"
                    >
                      <i className="fa-solid fa-bag-shopping me-2"></i> Claim Combo Deal
                    </Link>
                  ) : (
                    <Link to="/Product" className="btn btn-primary rounded-3 w-100 py-2 fw-bold">
                      Claim Combo Deal
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* 3. GTA VI Standalone Game Deal */}
            <div className="col-12 col-lg-4">
              <div className="deal-card">
                <span className="deal-card-badge badge-game">Pre-Order Deal</span>
                <span className="deal-card-save-pill">21% OFF</span>

                <div className="deal-card-img-wrap">
                  <img
                    src="http://localhost:5000/uploads/gta6-game.jpg"
                    alt="Grand Theft Auto VI Game"
                    onError={(e) => {
                      e.target.src = book1;
                    }}
                  />
                </div>

                <div className="deal-card-body">
                  <h3 className="deal-card-title">Grand Theft Auto VI (GTA 6) - PS5 Edition</h3>
                  <p className="deal-card-desc">
                    Return to Vice City with Lucia and Jason in Rockstar Games' most ambitious next-gen open-world blockbuster.
                  </p>

                  <ul className="deal-card-features">
                    <li><i className="fa-solid fa-check"></i> 4K 60FPS Ultra Ray Tracing</li>
                    <li><i className="fa-solid fa-check"></i> Dual Protagonist Vice City Story</li>
                    <li><i className="fa-solid fa-check"></i> DualSense Haptic Feedback &amp; Audio</li>
                    <li><i className="fa-solid fa-check"></i> Pre-order Day-1 DLC Included</li>
                  </ul>

                  <div className="deal-price-row mt-auto">
                    <span className="deal-price-current">&#8377;5,499</span>
                    <span className="deal-price-original">&#8377;6,999</span>
                  </div>

                  {gtaProduct ? (
                    <Link
                      to={`/prodDetail/${gtaProduct._id}`}
                      className="btn btn-outline-primary rounded-3 w-100 py-2 fw-bold"
                    >
                      Pre-Order GTA VI
                    </Link>
                  ) : (
                    <Link to="/Product" className="btn btn-outline-primary rounded-3 w-100 py-2 fw-bold">
                      Pre-Order GTA VI
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FULL CATALOG SECTION */}
      <section className="catalog-section py-5">
        <div className="container">
          <div className="section-header text-center mb-5">
            <p className="section-kicker">Featured Gear &amp; Games</p>
            <h2 className="section-title">Pick Your Battle Station Setup</h2>
            <p className="section-subtitle">
              Verified gaming products, clear pricing, and instant specs breakdown.
            </p>
            <div className="section-divider-line mx-auto"></div>
          </div>

          <div className="row g-4">
            {products.length === 0 ? (
              <div className="col-12 text-center py-5">
                <p className="text-muted fs-5">No gaming products available at the moment.</p>
              </div>
            ) : (
              products.map((product) => {
                const isCombo = product.pname?.toLowerCase().includes("combo");
                const isGTA = product.pname?.toLowerCase().includes("gta");
                return (
                  <div className="col-12 col-md-6 col-lg-4" key={product._id}>
                    <div className={`book-card h-100 d-flex flex-column ${isCombo ? "border-primary" : ""}`}>
                      <div className="book-card-image-wrap position-relative">
                        {isCombo && (
                          <span
                            className="badge bg-danger position-absolute top-0 start-0 m-2 px-2 py-1"
                            style={{ zIndex: 1, fontSize: "11px" }}
                          >
                            MEGA COMBO
                          </span>
                        )}
                        {isGTA && !isCombo && (
                          <span
                            className="badge bg-success position-absolute top-0 start-0 m-2 px-2 py-1"
                            style={{ zIndex: 1, fontSize: "11px" }}
                          >
                            SPECIAL OFFER
                          </span>
                        )}
                        <img
                          src={`http://localhost:5000/uploads/${product.pimg}`}
                          alt={product.pname}
                          className="book-card-img"
                          onError={(e) => {
                            e.target.src = book1;
                          }}
                        />
                      </div>
                      <div className="book-card-content d-flex flex-column flex-grow-1 p-4">
                        <h4 className="book-card-title">{product.pname}</h4>
                        <p className="book-card-desc flex-grow-1">{product.description}</p>
                        <div className="book-card-price mb-3">&#8377;{product.price}</div>
                        <Link
                          to={`/prodDetail/${product._id}`}
                          className="btn-book-action mt-auto"
                        >
                          Get More Info
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="about-section py-5 bg-surface">
        <div className="container py-3">
          <div className="row align-items-center g-5">
            <div className="col-12 col-lg-6">
              <div className="about-text-wrapper pe-lg-4">
                <h2 className="about-title">About GameKart</h2>
                <p className="about-paragraph">
                  Welcome to GameKart, your premier gaming ecommerce hub built for
                  casual players, hardcore gamers, and esports enthusiasts alike.
                  We deliver cutting-edge gaming hardware, wireless controllers,
                  VR headsets, and trending game editions directly to your door.
                </p>
                <p className="about-paragraph">
                  Our mission is to elevate your setup with authentic gaming gear,
                  unbeatable prices, rapid delivery, and 24/7 dedicated support.
                  Every product is curated to ensure peak performance and minimal latency.
                </p>
                <p className="about-paragraph highlight-text">
                  At GameKart, we power your passion for play and help you conquer
                  every virtual arena.
                </p>
              </div>
            </div>

            <div className="col-12 col-lg-6 text-center">
              <div className="about-image-wrapper">
                <img src={book1} alt="About GameKart" className="about-img" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default Home;
