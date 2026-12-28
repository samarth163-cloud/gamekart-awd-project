import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../Component/Navbar";
import Footer from "../Component/Footer";

const Cart = () => {
  const [data, setData] = useState([]);
  const [placing, setPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod"); // "cod" or "online"
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [onlineTab, setOnlineTab] = useState("upi"); // "upi" or "card"
  const [upiId, setUpiId] = useState("user@okhdfcbank");
  const [cardNumber, setCardNumber] = useState("4532 8921 7845 9012");
  const [cardExpiry, setCardExpiry] = useState("12/28");
  const [cardCvv, setCardCvv] = useState("789");
  const [isProcessing, setIsProcessing] = useState(false);

  const navigate = useNavigate();
  const uid = localStorage.getItem("id");

  const fetchCart = async () => {
    if (!uid) return;
    try {
      const response = await fetch(`http://localhost:4000/cart/${uid}`);
      if (response.ok) {
        const result = await response.json();
        setData(result);
      }
    } catch (error) {
      console.error("Error fetching cart:", error);
    }
  };

  const handleDelete = async (cartId) => {
    try {
      const response = await fetch(`http://localhost:4000/Delorders/${cartId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        alert("Item removed from cart");
        fetchCart();
      } else {
        alert("Failed to remove item");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("An error occurred");
    }
  };

  const executeOrderPlacement = async (method, paymentStatus) => {
    if (data.length === 0) return;
    setPlacing(true);
    try {
      const response = await fetch("http://localhost:4000/placeOrder", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: uid,
          payment_method: method,
          payment_status: paymentStatus,
          order_status: "Confirmed",
        }),
      });

      if (response.ok) {
        if (paymentStatus === "Paid") {
          alert(`Payment of ₹${total} Successful!\nYour order has been confirmed and forwarded to Admin.`);
        } else {
          alert("Order placed successfully with Cash on Delivery!\nYour order has been forwarded to Admin.");
        }
        setShowPaymentModal(false);
        navigate("/orders");
      } else {
        alert("Failed to place order. Please try again.");
      }
    } catch (error) {
      console.error("Error placing order:", error);
      alert("An error occurred while placing order.");
    } finally {
      setPlacing(false);
      setIsProcessing(false);
    }
  };

  const handleCheckoutClick = () => {
    if (data.length === 0) return;
    if (paymentMethod === "online") {
      setShowPaymentModal(true);
    } else {
      executeOrderPlacement("Cash on Delivery", "Pending (COD)");
    }
  };

  const handleOnlinePaymentSubmit = (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      executeOrderPlacement(
        onlineTab === "upi" ? "Online (UPI)" : "Online (Card)",
        "Paid"
      );
    }, 1200);
  };

  useEffect(() => {
    fetchCart();
  }, [uid]);

  const total = data.reduce((sum, item) => {
    const product = item.product_details?.[0] || {};
    return sum + Number(product.price || 0);
  }, 0);

  return (
    <>
      <Navbar />
      <main className="page-shell cart-page">
        <div className="container">
          <nav aria-label="breadcrumb" className="mb-4">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <Link to="/" className="text-decoration-none text-primary">
                  Home
                </Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                Cart
              </li>
            </ol>
          </nav>

          {!uid ? (
            <div className="cart-panel text-center p-5">
              <p className="section-kicker">Cart</p>
              <h1 className="section-title">Login Required</h1>
              <p className="section-subtitle mb-4">
                Please login before viewing your cart.
              </p>
              <Link to="/login" className="btn btn-primary rounded-3 px-4">
                Login
              </Link>
            </div>
          ) : (
            <div className="row g-4">
              <div className="col-12 col-lg-8">
                <div className="cart-panel">
                  <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-end gap-3 border-bottom pb-3 mb-4">
                    <div>
                      <p className="section-kicker mb-1">Shopping Cart</p>
                      <h1 className="h3 mb-0">Added Items</h1>
                    </div>
                    <Link to="/Product" className="btn-book-action orders-browse-link">
                      Add More
                    </Link>
                  </div>

                  <div className="table-responsive">
                    <table className="table table-hover align-middle orders-table">
                      <thead className="table-light">
                        <tr>
                          <th>Item</th>
                          <th>Image</th>
                          <th>Price</th>
                          <th>Added Date</th>
                          <th className="text-end">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="text-center py-5 text-muted">
                              Your cart is empty. Browse our{" "}
                              <Link to="/Product" className="text-primary">
                                collection
                              </Link>
                              .
                            </td>
                          </tr>
                        ) : (
                          data.map((item) => {
                            const product = item.product_details?.[0] || {};
                            return (
                              <tr key={item._id}>
                                <td className="fw-semibold text-dark">
                                  {product.pname || "Gaming Item"}
                                </td>
                                <td>
                                  {product.pimg ? (
                                    <img
                                      src={`http://localhost:5000/uploads/${product.pimg}`}
                                      alt={product.pname}
                                      className="order-thumb"
                                    />
                                  ) : (
                                    <span className="text-muted small">No image</span>
                                  )}
                                </td>
                                <td className="fw-bold text-primary">
                                  &#8377;{product.price || 0}
                                </td>
                                <td className="text-muted">
                                  {new Date(item.order_date).toLocaleDateString()}
                                </td>
                                <td className="text-end">
                                  <button
                                    onClick={() => handleDelete(item._id)}
                                    className="btn btn-outline-danger btn-sm px-3 btn-remove-order"
                                  >
                                    Remove
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="col-12 col-lg-4">
                <aside className="cart-panel cart-summary">
                  <p className="section-kicker mb-1">Checkout</p>
                  <h2 className="h4 mb-4">Order Summary</h2>
                  
                  <div className="cart-summary-line">
                    <span>Total Items</span>
                    <strong>{data.length}</strong>
                  </div>
                  <div className="cart-summary-line">
                    <span>Delivery Charges</span>
                    <strong className="text-success">FREE</strong>
                  </div>
                  <div className="cart-summary-line border-top pt-2">
                    <span>Total Payable</span>
                    <strong className="fs-5 text-primary">&#8377;{total}</strong>
                  </div>

                  <div className="mt-4 pt-3 border-top">
                    <p className="fw-bold mb-2 small text-uppercase text-muted" style={{ letterSpacing: "0.5px" }}>
                      Select Payment Mode:
                    </p>
                    
                    <div className="d-flex flex-column gap-2 mb-3">
                      <label
                        className={`d-flex align-items-center gap-3 p-3 rounded-3 border cursor-pointer ${
                          paymentMethod === "cod" ? "border-primary bg-light" : "border-light-subtle"
                        }`}
                        style={{ cursor: "pointer", transition: "all 0.2s" }}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="cod"
                          checked={paymentMethod === "cod"}
                          onChange={() => setPaymentMethod("cod")}
                          className="form-check-input mt-0"
                        />
                        <div>
                          <div className="fw-semibold">💵 Cash on Delivery (COD)</div>
                          <div className="small text-muted">Pay in cash when package arrives</div>
                        </div>
                      </label>

                      <label
                        className={`d-flex align-items-center gap-3 p-3 rounded-3 border cursor-pointer ${
                          paymentMethod === "online" ? "border-primary bg-light" : "border-light-subtle"
                        }`}
                        style={{ cursor: "pointer", transition: "all 0.2s" }}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="online"
                          checked={paymentMethod === "online"}
                          onChange={() => setPaymentMethod("online")}
                          className="form-check-input mt-0"
                        />
                        <div>
                          <div className="fw-semibold">💳 Online Payment (UPI / Card)</div>
                          <div className="small text-muted">Instant payment gateway & fast confirmation</div>
                        </div>
                      </label>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary rounded-3 w-100 mt-2 py-2 fw-bold"
                    onClick={handleCheckoutClick}
                    disabled={data.length === 0 || placing}
                  >
                    {placing
                      ? "Processing..."
                      : paymentMethod === "online"
                      ? `Proceed to Pay ₹${total}`
                      : `Place Order (COD)`}
                  </button>

                  <div className="text-center mt-3">
                    <small className="text-muted">
                      <i className="fa-solid fa-shield-halved text-success me-1"></i>
                      100% Safe & Secure Checkout
                    </small>
                  </div>
                </aside>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Online Payment Modal */}
      {showPaymentModal && (
        <div className="payment-modal-backdrop" role="dialog" aria-modal="true">
          <div className="payment-modal" style={{ width: "min(100%, 480px)" }}>
            <button
              type="button"
              className="payment-modal-close"
              onClick={() => setShowPaymentModal(false)}
              aria-label="Close"
              disabled={isProcessing}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
            <p className="section-kicker mb-1">GameKart Secure Checkout</p>
            <h3 className="mb-2">Complete Payment</h3>
            <p className="text-muted small mb-3">
              Total Payable: <strong className="text-primary fs-5">&#8377;{total}</strong>
            </p>

            {/* Payment Tabs */}
            <div className="d-flex gap-2 border-bottom pb-2 mb-3">
              <button
                type="button"
                className={`btn btn-sm ${
                  onlineTab === "upi" ? "btn-primary" : "btn-outline-secondary"
                }`}
                onClick={() => setOnlineTab("upi")}
              >
                <i className="fa-solid fa-qrcode me-1"></i> UPI / QR Code
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  onlineTab === "card" ? "btn-primary" : "btn-outline-secondary"
                }`}
                onClick={() => setOnlineTab("card")}
              >
                <i className="fa-solid fa-credit-card me-1"></i> Debit / Credit Card
              </button>
            </div>

            <form onSubmit={handleOnlinePaymentSubmit}>
              {onlineTab === "upi" ? (
                <div className="text-center py-2">
                  <div
                    className="p-3 bg-white border rounded d-inline-block shadow-sm mb-3"
                    style={{ maxWidth: "160px" }}
                  >
                    {/* Simulated QR Code */}
                    <div
                      style={{
                        width: "130px",
                        height: "130px",
                        background:
                          "repeating-linear-gradient(45deg, #17121A 0, #17121A 8px, #fff 8px, #fff 16px)",
                        borderRadius: "6px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#fff",
                        fontWeight: "bold",
                        fontSize: "12px",
                        textAlign: "center",
                        padding: "8px",
                      }}
                    >
                      <span className="bg-dark p-1 rounded">SCAN & PAY ₹{total}</span>
                    </div>
                  </div>
                  <div className="mb-3 text-start">
                    <label className="form-label small">Or Enter UPI ID / VPA</label>
                    <input
                      type="text"
                      className="form-control"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. mobile@upi"
                      required
                    />
                    <small className="text-muted">Supports Google Pay, PhonePe, Paytm, BHIM</small>
                  </div>
                </div>
              ) : (
                <div className="py-2">
                  <div className="mb-3">
                    <label className="form-label small">Card Number</label>
                    <input
                      type="text"
                      className="form-control"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="XXXX XXXX XXXX XXXX"
                      required
                    />
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label small">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        className="form-control"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/YY"
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small">CVV</label>
                      <input
                        type="password"
                        maxLength="4"
                        className="form-control"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        placeholder="***"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary rounded-3 w-100 py-2 fw-bold"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <span>
                    <i className="fa-solid fa-spinner fa-spin me-2"></i>
                    Processing Payment...
                  </span>
                ) : (
                  <span>
                    <i className="fa-solid fa-lock me-2"></i>
                    Pay &#8377;{total} & Confirm Order
                  </span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default Cart;
