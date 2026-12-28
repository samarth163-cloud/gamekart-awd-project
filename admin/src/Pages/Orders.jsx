import React, { useState, useEffect } from "react";
import Navbar from "../Component/Navbar";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  const fetchOrders = async (showLoading = false) => {
    if (showLoading) setIsRefreshing(true);
    try {
      const response = await fetch("http://localhost:5000/orders");
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
        setLastRefreshed(new Date());
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      if (showLoading) {
        setTimeout(() => setIsRefreshing(false), 400);
      }
    }
  };

  useEffect(() => {
    fetchOrders();
    // Auto-refresh every 8 seconds for real-time new order reception
    const interval = setInterval(() => {
      fetchOrders();
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(
        `http://localhost:5000/updateOrderStatus/${orderId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order_status: newStatus }),
        }
      );
      if (response.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o._id === orderId ? { ...o, order_status: newStatus } : o
          )
        );
      } else {
        alert("Failed to update status");
      }
    } catch (err) {
      console.error("Error updating order status:", err);
      alert("Error updating status");
    }
  };

  const handleUpdatePaymentStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(
        `http://localhost:5000/updatePaymentStatus/${orderId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ payment_status: newStatus }),
        }
      );
      if (response.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o._id === orderId ? { ...o, payment_status: newStatus } : o
          )
        );
      } else {
        alert("Failed to update payment status");
      }
    } catch (err) {
      console.error("Error updating payment status:", err);
      alert("Error updating payment status");
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to delete this order?")) return;
    try {
      const response = await fetch(`http://localhost:5000/orders/${orderId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setOrders((prev) => prev.filter((o) => o._id !== orderId));
      } else {
        alert("Failed to delete order");
      }
    } catch (err) {
      console.error("Error deleting order:", err);
      alert("Error deleting order");
    }
  };

  // Metrics calculation
  const totalOrders = orders.length;
  const newOrders = orders.filter(
    (o) =>
      o.order_status === "Placed" ||
      !o.order_status ||
      (Date.now() - new Date(o.order_date).getTime() < 24 * 60 * 60 * 1000)
  ).length;

  const totalRevenue = orders.reduce((sum, o) => {
    const p = o.product_details?.[0] || {};
    return sum + Number(p.price || 0);
  }, 0);

  const paidOrders = orders.filter((o) => o.payment_status === "Paid").length;
  const codOrders = orders.filter(
    (o) =>
      o.payment_method === "Cash on Delivery" ||
      o.payment_status === "Pending (COD)"
  ).length;

  // Filtering
  const filteredOrders = orders.filter((order) => {
    const user = order.user_details?.[0] || {};
    const product = order.product_details?.[0] || {};
    const matchesSearch =
      (user.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (user.email || "").toLowerCase().includes(search.toLowerCase()) ||
      (product.pname || "").toLowerCase().includes(search.toLowerCase()) ||
      (order._id || "").toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (filterStatus === "all") return true;
    if (filterStatus === "new") {
      return (
        order.order_status === "Placed" ||
        !order.order_status ||
        (Date.now() - new Date(order.order_date).getTime() < 24 * 60 * 60 * 1000)
      );
    }
    if (filterStatus === "paid") return order.payment_status === "Paid";
    if (filterStatus === "cod") {
      return (
        order.payment_method === "Cash on Delivery" ||
        order.payment_status === "Pending (COD)"
      );
    }
    return (order.order_status || "").toLowerCase() === filterStatus.toLowerCase();
  });

  return (
    <Navbar>
      <section className="admin-panel">
        {/* Header */}
        <div className="admin-panel-header d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <p className="admin-kicker mb-0">Sales & Fulfillment</p>
              <span className="pulse-live-badge">
                <span className="pulse-dot"></span> Real-time Sync
              </span>
            </div>
            <h3 className="admin-panel-title mb-1">Customer Orders Management</h3>
            <p className="admin-panel-subtitle mb-0">
              Live orders feed, payment confirmations, and fulfillment tracking.
            </p>
          </div>

          <div className="d-flex align-items-center gap-2">
            <button
              onClick={() => fetchOrders(true)}
              className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-2"
              title="Refresh orders now"
              disabled={isRefreshing}
            >
              <i
                className={`fa-solid fa-arrows-rotate ${
                  isRefreshing ? "fa-spin" : ""
                }`}
              ></i>
              <span>Refresh</span>
            </button>
            <span className="stat-pill">
              <i className="fa-solid fa-receipt"></i>
              {orders.length} Total Orders
            </span>
          </div>
        </div>

        {/* Metrics Row */}
        <div className="px-4 pt-3">
          <div className="row g-3">
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="admin-metric-card">
                <div>
                  <p className="metric-label">Total Orders</p>
                  <h4 className="metric-val">{totalOrders}</h4>
                </div>
                <div
                  className="admin-metric-icon"
                  style={{ background: "#EEF2FF", color: "#4F46E5" }}
                >
                  <i className="fa-solid fa-boxes-stacked"></i>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div className="admin-metric-card">
                <div>
                  <p className="metric-label">New / Recent</p>
                  <h4 className="metric-val text-danger d-flex align-items-center gap-2">
                    {newOrders}
                    {newOrders > 0 && (
                      <span className="badge-new-order">NEW</span>
                    )}
                  </h4>
                </div>
                <div
                  className="admin-metric-icon"
                  style={{ background: "#FEF2F2", color: "#EF4444" }}
                >
                  <i className="fa-solid fa-bell"></i>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div className="admin-metric-card">
                <div>
                  <p className="metric-label">Total Revenue</p>
                  <h4 className="metric-val text-success">
                    &#8377;{totalRevenue.toLocaleString("en-IN")}
                  </h4>
                </div>
                <div
                  className="admin-metric-icon"
                  style={{ background: "#ECFDF5", color: "#10B981" }}
                >
                  <i className="fa-solid fa-indian-rupee-sign"></i>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div className="admin-metric-card">
                <div>
                  <p className="metric-label">Paid / COD</p>
                  <h4 className="metric-val text-primary" style={{ fontSize: "19px" }}>
                    {paidOrders} Paid / {codOrders} COD
                  </h4>
                </div>
                <div
                  className="admin-metric-icon"
                  style={{ background: "#F3E8FF", color: "#9333EA" }}
                >
                  <i className="fa-solid fa-credit-card"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="px-4 pt-4 pb-2">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className={`order-filter-pill ${
                  filterStatus === "all" ? "active" : ""
                }`}
                onClick={() => setFilterStatus("all")}
              >
                All ({orders.length})
              </button>
              <button
                type="button"
                className={`order-filter-pill ${
                  filterStatus === "new" ? "active" : ""
                }`}
                onClick={() => setFilterStatus("new")}
              >
                New / Recent ({newOrders})
              </button>
              <button
                type="button"
                className={`order-filter-pill ${
                  filterStatus === "confirmed" ? "active" : ""
                }`}
                onClick={() => setFilterStatus("confirmed")}
              >
                Confirmed
              </button>
              <button
                type="button"
                className={`order-filter-pill ${
                  filterStatus === "shipped" ? "active" : ""
                }`}
                onClick={() => setFilterStatus("shipped")}
              >
                Shipped
              </button>
              <button
                type="button"
                className={`order-filter-pill ${
                  filterStatus === "delivered" ? "active" : ""
                }`}
                onClick={() => setFilterStatus("delivered")}
              >
                Delivered
              </button>
              <button
                type="button"
                className={`order-filter-pill ${
                  filterStatus === "paid" ? "active" : ""
                }`}
                onClick={() => setFilterStatus("paid")}
              >
                Paid ({paidOrders})
              </button>
              <button
                type="button"
                className={`order-filter-pill ${
                  filterStatus === "cod" ? "active" : ""
                }`}
                onClick={() => setFilterStatus("cod")}
              >
                COD ({codOrders})
              </button>
            </div>

            <div style={{ minWidth: "260px" }}>
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-white border-end-0">
                  <i className="fa-solid fa-magnifying-glass text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0"
                  placeholder="Search customer, item, or order ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Table Body */}
        <div className="admin-panel-body">
          <div className="table-responsive">
            <table className="table table-hover align-middle admin-table">
              <thead>
                <tr>
                  <th>Order Info</th>
                  <th>Customer Details</th>
                  <th>Product Details</th>
                  <th>Amount</th>
                  <th>Payment Status</th>
                  <th>Order Status</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-state py-5 text-center">
                      <div className="py-4">
                        <i
                          className="fa-solid fa-inbox text-muted mb-2"
                          style={{ fontSize: "36px" }}
                        ></i>
                        <h5 className="text-muted mt-2">No orders found</h5>
                        <small className="text-muted">
                          {orders.length === 0
                            ? "Customer orders will appear here automatically when placed."
                            : "No orders match the selected filter or search."}
                        </small>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const user = order.user_details?.[0] || {};
                    const product = order.product_details?.[0] || {};
                    const isPaid = order.payment_status === "Paid";
                    const isCOD =
                      order.payment_method === "Cash on Delivery" ||
                      order.payment_status === "Pending (COD)";
                    const isRecent =
                      order.order_status === "Placed" ||
                      !order.order_status ||
                      Date.now() - new Date(order.order_date).getTime() <
                        24 * 60 * 60 * 1000;
                    const orderStatus = order.order_status || "Confirmed";

                    return (
                      <tr key={order._id}>
                        {/* Order Info */}
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <span className="fw-bold font-monospace small text-primary">
                              #{order._id.slice(-6).toUpperCase()}
                            </span>
                            {isRecent && (
                              <span className="badge-new-order">NEW</span>
                            )}
                          </div>
                          <div className="small text-muted mt-1">
                            <i className="fa-regular fa-calendar me-1"></i>
                            {new Date(order.order_date).toLocaleDateString()}
                          </div>
                          <div className="small text-muted" style={{ fontSize: "11px" }}>
                            <i className="fa-regular fa-clock me-1"></i>
                            {new Date(order.order_date).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </td>

                        {/* Customer */}
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <div
                              style={{
                                width: "32px",
                                height: "32px",
                                borderRadius: "50%",
                                background: "#EDE9FE",
                                color: "#6D28D9",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: "bold",
                                fontSize: "13px",
                              }}
                            >
                              {(user.name || "G").charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="fw-semibold">
                                {user.name || "Customer (UID: " + order.uid.slice(-6) + ")"}
                              </div>
                              <div className="small text-muted">
                                {user.email || "No email"}
                              </div>
                              {user.city && (
                                <div
                                  className="small text-muted"
                                  style={{ fontSize: "11px" }}
                                >
                                  <i className="fa-solid fa-location-dot me-1 text-danger"></i>
                                  {user.city}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Product */}
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            {product.pimg ? (
                              <img
                                src={`http://localhost:5000/uploads/${product.pimg}`}
                                alt={product.pname}
                                className="order-thumb"
                              />
                            ) : (
                              <span className="text-muted small">No Image</span>
                            )}
                            <div>
                              <div className="fw-semibold">
                                {product.pname || "Product ID: " + order.pid}
                              </div>
                              <div
                                className="small text-muted text-truncate"
                                style={{ maxWidth: "220px", fontSize: "11.5px" }}
                              >
                                {product.description || "Gaming Catalogue Item"}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Price */}
                        <td>
                          <span className="price-text">
                            &#8377;{product.price || 0}
                          </span>
                        </td>

                        {/* Payment */}
                        <td>
                          <div className="d-flex flex-column gap-1">
                            {isPaid ? (
                              <span className="badge bg-success text-white px-2 py-1 align-self-start">
                                <i className="fa-solid fa-circle-check me-1"></i> PAID
                              </span>
                            ) : isCOD ? (
                              <span className="badge bg-info text-dark px-2 py-1 align-self-start">
                                <i className="fa-solid fa-truck me-1"></i> CASH ON DELIVERY
                              </span>
                            ) : (
                              <span className="badge bg-warning text-dark px-2 py-1 align-self-start">
                                <i className="fa-solid fa-clock me-1"></i> PENDING
                              </span>
                            )}
                            <small className="text-muted" style={{ fontSize: "11px" }}>
                              {order.payment_method || (isPaid ? "Online (UPI/Card)" : "Cash on Delivery")}
                            </small>
                            {!isPaid && (
                              <button
                                type="button"
                                className="btn btn-link p-0 text-success text-decoration-none small text-start"
                                style={{ fontSize: "11px" }}
                                onClick={() =>
                                  handleUpdatePaymentStatus(order._id, "Paid")
                                }
                              >
                                <i className="fa-solid fa-check me-1"></i> Mark Paid
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Order Status */}
                        <td>
                          <select
                            className="order-status-select"
                            value={orderStatus}
                            onChange={(e) =>
                              handleUpdateOrderStatus(order._id, e.target.value)
                            }
                          >
                            <option value="Placed">🟡 Placed (New)</option>
                            <option value="Confirmed">🟢 Confirmed</option>
                            <option value="Shipped">🚚 Shipped</option>
                            <option value="Delivered">✅ Delivered</option>
                            <option value="Cancelled">❌ Cancelled</option>
                          </select>
                        </td>

                        {/* Actions */}
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm px-2"
                            title="Delete / Cancel Order"
                            onClick={() => handleDeleteOrder(order._id)}
                          >
                            <i className="fa-solid fa-trash-can"></i>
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
      </section>
    </Navbar>
  );
};

export default Orders;
