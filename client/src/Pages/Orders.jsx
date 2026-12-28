import React, { useState, useEffect } from "react";
import Navbar from "../Component/Navbar";
import Footer from "../Component/Footer";
import { Link } from "react-router-dom";

const Orders = () => {
  const [data, setData] = useState([]);
  const [paymentOrder, setPaymentOrder] = useState(null);
  const [paying, setPaying] = useState(false);
  const [payTab, setPayTab] = useState("upi");
  const [upiId, setUpiId] = useState("gamer@okhdfcbank");

  const fetchData = async () => {
    const id = localStorage.getItem("id");
    if (!id) return;
    try {
      const response = await fetch("http://localhost:4000/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });
      if (response.ok) {
        const result = await response.json();
        setData(result);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    try {
      const response = await fetch(
        `http://localhost:4000/Delorders/${orderId}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        alert("Order cancelled successfully");
        setData((prev) => prev.filter((o) => o._id !== orderId));
      } else {
        alert("Failed to cancel order");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("An error occurred");
    }
  };

  const handlePaymentClick = (order) => {
    setPaymentOrder(order);
  };

  const closePaymentPopup = () => {
    setPaymentOrder(null);
  };

  const handlePaymentDone = async () => {
    if (!paymentOrder?._id) return;
    setPaying(true);
    try {
      const response = await fetch("http://localhost:4000/payOrder", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId: paymentOrder._id,
          payment_method: payTab === "upi" ? "Online (UPI)" : "Online (Card)",
        }),
      });

      if (response.ok) {
        alert("Payment completed successfully!\nYour order is now marked as Paid and Confirmed.");
        setData((orders) =>
          orders.map((order) =>
            order._id === paymentOrder._id
              ? {
                  ...order,
                  payment_status: "Paid",
                  order_status: "Confirmed",
                  payment_method:
                    payTab === "upi" ? "Online (UPI)" : "Online (Card)",
                }
              : order
          )
        );
        closePaymentPopup();
      } else {
        alert("Failed to record payment. Please try again.");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("An error occurred while completing payment.");
    } finally {
      setPaying(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const selectedProduct = paymentOrder?.product_details?.[0] || {};

  return (
    <>
      <Navbar />
      <main className="page-shell">
        <div className="container">
          <nav aria-label="breadcrumb" className="mb-4">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <Link to="/" className="text-decoration-none text-primary">
                  Home
                </Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                My Orders
              </li>
            </ol>
          </nav>

          <div className="orders-panel">
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-end gap-3 border-bottom pb-3 mb-4">
              <div>
                <p className="section-kicker mb-1">Account Dashboard</p>
                <h2 className="h3 mb-0">My Placed Orders</h2>
                <small className="text-muted">
                  View order history, payment status, and delivery tracking.
                </small>
              </div>
              <Link to="/Product" className="btn-book-action orders-browse-link">
                Browse Gear
              </Link>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle orders-table">
                <thead className="table-light">
                  <tr>
                    <th>Item</th>
                    <th>Image</th>
                    <th>Price</th>
                    <th>Order Date</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-5 text-muted">
                        You have no placed orders yet. Add items from our{" "}
                        <Link to="/Product" className="text-primary">
                          collection
                        </Link>
                        .
                      </td>
                    </tr>
                  ) : (
                    data.map((order) => {
                      const product = order.product_details?.[0] || {};
                      const isPaid = order.payment_status === "Paid";
                      const isCOD =
                        order.payment_method === "Cash on Delivery" ||
                        order.payment_status === "Pending (COD)";
                      const orderStatus = order.order_status || "Confirmed";

                      return (
                        <tr key={order._id}>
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
                          <td className="text-muted small">
                            {new Date(order.order_date).toLocaleDateString()}
                          </td>
                          <td>
                            {isPaid ? (
                              <span className="badge bg-success text-white px-2 py-1">
                                <i className="fa-solid fa-circle-check me-1"></i> Paid ({order.payment_method || "Online"})
                              </span>
                            ) : isCOD ? (
                              <span className="badge bg-info text-dark px-2 py-1">
                                <i className="fa-solid fa-truck me-1"></i> Cash on Delivery
                              </span>
                            ) : (
                              <span className="badge bg-warning text-dark px-2 py-1">
                                <i className="fa-solid fa-clock me-1"></i> Pending Payment
                              </span>
                            )}
                          </td>
                          <td>
                            <span
                              className={`badge px-2 py-1 ${
                                orderStatus === "Delivered"
                                  ? "bg-success text-white"
                                  : orderStatus === "Shipped"
                                  ? "bg-warning text-dark"
                                  : "bg-primary text-white"
                              }`}
                            >
                              {orderStatus}
                            </span>
                          </td>
                          <td className="text-end">
                            <div className="order-action-group">
                              {!isPaid && !isCOD && (
                                <button
                                  onClick={() => handlePaymentClick(order)}
                                  className="btn btn-payment btn-sm px-3"
                                >
                                  Pay Online
                                </button>
                              )}
                              <button
                                onClick={() => handleCancelOrder(order._id)}
                                className="btn btn-outline-danger btn-sm px-2 btn-remove-order"
                                title="Cancel Order"
                              >
                                Cancel
                              </button>
                            </div>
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
      </main>

      {/* Payment Modal for Pending Orders */}
      {paymentOrder && (
        <div className="payment-modal-backdrop" role="dialog" aria-modal="true">
          <div className="payment-modal" style={{ width: "min(100%, 450px)" }}>
            <button
              type="button"
              className="payment-modal-close"
              onClick={closePaymentPopup}
              aria-label="Close"
              disabled={paying}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
            <p className="section-kicker mb-1">Payment Gateway</p>
            <h3 className="mb-3">Complete Payment</h3>

            <div className="payment-summary mb-3">
              <div className="payment-summary-line">
                <span>Product</span>
                <strong>{selectedProduct.pname || "Gaming Item"}</strong>
              </div>
              <div className="payment-summary-line">
                <span>Amount Due</span>
                <strong className="text-primary">&#8377;{selectedProduct.price || 0}</strong>
              </div>
              <div className="payment-summary-line">
                <span>Order Date</span>
                <strong>
                  {new Date(paymentOrder.order_date).toLocaleDateString()}
                </strong>
              </div>
            </div>

            <div className="d-flex gap-2 mb-3">
              <button
                type="button"
                className={`btn btn-sm ${
                  payTab === "upi" ? "btn-primary" : "btn-outline-secondary"
                }`}
                onClick={() => setPayTab("upi")}
              >
                <i className="fa-solid fa-qrcode me-1"></i> UPI
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  payTab === "card" ? "btn-primary" : "btn-outline-secondary"
                }`}
                onClick={() => setPayTab("card")}
              >
                <i className="fa-solid fa-credit-card me-1"></i> Card
              </button>
            </div>

            {payTab === "upi" ? (
              <div className="mb-3">
                <label className="form-label small">UPI ID</label>
                <input
                  type="text"
                  className="form-control"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. name@upi"
                />
              </div>
            ) : (
              <div className="mb-3">
                <label className="form-label small">Card Number</label>
                <input
                  type="text"
                  className="form-control"
                  defaultValue="4532 8921 7845 9012"
                  placeholder="Card Number"
                />
              </div>
            )}

            <button
              type="button"
              className="btn btn-primary rounded-3 w-100 py-2 fw-bold"
              onClick={handlePaymentDone}
              disabled={paying}
            >
              {paying ? (
                <span>
                  <i className="fa-solid fa-spinner fa-spin me-2"></i>
                  Processing...
                </span>
              ) : (
                <span>
                  <i className="fa-solid fa-check me-2"></i>
                  Confirm Payment (&#8377;{selectedProduct.price || 0})
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default Orders;
