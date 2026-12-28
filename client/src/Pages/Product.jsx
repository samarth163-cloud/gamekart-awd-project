import React, { useEffect, useState } from "react";
import Navbar from "../Component/Navbar";
import { Link } from "react-router-dom";
import Footer from "../Component/Footer";
import { API_URL } from "../config";

const ProductPage = () => {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchData = async () => {
    try {
      const response = await fetch(`${API_URL}/getProducts`);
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

  const handleSearch = async (e) => {
    const query = e.target.value;
    setSearchTerm(query);
    if (!query.trim()) {
      fetchData();
      return;
    }
    try {
      const response = await fetch(
        `${API_URL}/searchProducts?query=${encodeURIComponent(query)}`
      );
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

  const filteredProducts = products.filter((product) => {
    if (category === "all") return true;
    const name = (product.pname || "").toLowerCase();
    const desc = (product.description || "").toLowerCase();

    if (category === "combos") {
      return name.includes("combo") || desc.includes("combo") || desc.includes("save");
    }
    if (category === "playstation") {
      return name.includes("playstation") || name.includes("ps5") || name.includes("console");
    }
    if (category === "gta") {
      return name.includes("gta") || name.includes("theft") || name.includes("game");
    }
    if (category === "gear") {
      return (
        name.includes("headset") ||
        name.includes("keyboard") ||
        name.includes("mouse") ||
        name.includes("chair") ||
        name.includes("controller") ||
        name.includes("monitor")
      );
    }
    return true;
  });

  return (
    <>
      <Navbar />
      <main className="catalog-page page-shell">
        <div className="container">
          <div className="section-header text-center mb-4">
            <p className="section-kicker">Gaming Gear &amp; Exclusive Bundles</p>
            <h1 className="section-title">Explore Store Catalog</h1>
            <p className="section-subtitle">
              Browse GTA VI pre-orders, PS5 console bundles, and professional gaming gear.
            </p>
          </div>

          {/* Search Bar */}
          <div className="row mb-4">
            <div className="col-12 col-md-8 col-lg-6 mx-auto">
              <div className="search-panel">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                  }}
                >
                  <input
                    type="search"
                    placeholder="Search for GTA 6, PS5 Combo, controllers, consoles..."
                    value={searchTerm}
                    onChange={handleSearch}
                    className="form-control form-control-lg search-input px-4"
                  />
                </form>
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="category-filter-wrap mb-5">
            <button
              type="button"
              className={`cat-filter-btn ${category === "all" ? "active" : ""}`}
              onClick={() => setCategory("all")}
            >
              All Items ({products.length})
            </button>
            <button
              type="button"
              className={`cat-filter-btn ${category === "combos" ? "active" : ""}`}
              onClick={() => setCategory("combos")}
            >
              🔥 Deals &amp; Combos
            </button>
            <button
              type="button"
              className={`cat-filter-btn ${category === "playstation" ? "active" : ""}`}
              onClick={() => setCategory("playstation")}
            >
              🎮 PlayStation &amp; Consoles
            </button>
            <button
              type="button"
              className={`cat-filter-btn ${category === "gta" ? "active" : ""}`}
              onClick={() => setCategory("gta")}
            >
              🌴 GTA VI &amp; Games
            </button>
            <button
              type="button"
              className={`cat-filter-btn ${category === "gear" ? "active" : ""}`}
              onClick={() => setCategory("gear")}
            >
              🎧 Gear &amp; Accessories
            </button>
          </div>

          {/* Product Grid */}
          <div className="row g-4">
            {filteredProducts.length === 0 ? (
              <div className="col-12 text-center py-5">
                <p className="text-muted fs-5">No gaming products found in this category.</p>
              </div>
            ) : (
              filteredProducts.map((product) => {
                const isCombo = product.pname?.toLowerCase().includes("combo");
                const isGTA = product.pname?.toLowerCase().includes("gta");
                const isPS5 = product.pname?.toLowerCase().includes("playstation");

                return (
                  <div
                    key={product._id || product.id}
                    className="col-12 col-md-6 col-lg-4"
                  >
                    <div
                      className={`book-card h-100 d-flex flex-column ${
                        isCombo ? "border-primary" : ""
                      }`}
                    >
                      <div className="book-card-image-wrap position-relative">
                        {isCombo && (
                          <span
                            className="badge bg-danger position-absolute top-0 start-0 m-2 px-2 py-1"
                            style={{ zIndex: 1, fontSize: "11px" }}
                          >
                            MEGA COMBO (SAVE &#8377;5,000)
                          </span>
                        )}
                        {isGTA && !isCombo && (
                          <span
                            className="badge bg-success position-absolute top-0 start-0 m-2 px-2 py-1"
                            style={{ zIndex: 1, fontSize: "11px" }}
                          >
                            PRE-ORDER (21% OFF)
                          </span>
                        )}
                        {isPS5 && !isCombo && (
                          <span
                            className="badge bg-primary position-absolute top-0 start-0 m-2 px-2 py-1"
                            style={{ zIndex: 1, fontSize: "11px" }}
                          >
                            SPECIAL OFFER
                          </span>
                        )}

                        <Link to={`/prodDetail/${product._id}`}>
                          <img
                            className="book-card-img"
                            src={`${API_URL}/uploads/${product.pimg}`}
                            alt={product.pname}
                          />
                        </Link>
                      </div>

                      <div className="book-card-content d-flex flex-column flex-grow-1 p-4">
                        <h4 className="book-card-title">{product.pname}</h4>
                        <p className="book-card-desc flex-grow-1">
                          {product.description}
                        </p>
                        <div className="d-flex align-items-baseline gap-2 mb-3">
                          <div className="book-card-price">&#8377;{product.price}</div>
                          {isCombo && (
                            <span className="text-muted text-decoration-line-through small">
                              &#8377;57,999
                            </span>
                          )}
                          {isGTA && !isCombo && (
                            <span className="text-muted text-decoration-line-through small">
                              &#8377;6,999
                            </span>
                          )}
                          {isPS5 && !isCombo && (
                            <span className="text-muted text-decoration-line-through small">
                              &#8377;49,999
                            </span>
                          )}
                        </div>

                        <Link
                          to={`/prodDetail/${product._id}`}
                          className="btn-book-action mt-auto"
                        >
                          View Details &amp; Buy
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default ProductPage;
