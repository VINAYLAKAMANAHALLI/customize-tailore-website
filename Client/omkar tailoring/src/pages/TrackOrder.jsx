import React, { useState } from "react";
import axios from "axios";
import {
  FaSearch,
  FaCheck,
  FaCut,
  FaCheckCircle,
  FaBoxOpen,
  FaClock,
  FaBolt,
  FaExclamationCircle,
} from "react-icons/fa";
import { GiSewingMachine } from "react-icons/gi";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const ORDER_STEPS = [
  { key: "Pending", label: "Pending", icon: FaClock },
  { key: "Cutting", label: "Cutting", icon: FaCut },
  { key: "Stitching", label: "Stitching", icon: GiSewingMachine },
  { key: "Ready", label: "Ready", icon: FaCheckCircle },
  { key: "Delivered", label: "Delivered", icon: FaBoxOpen },
];

const formatDate = (dateStr) => {
  if (!dateStr) return "Not scheduled";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "Not scheduled";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatCurrency = (amount) => {
  const num = Number(amount);
  if (Number.isNaN(num)) return "₹0";
  return `₹${num.toLocaleString("en-IN")}`;
};

const TrackOrder = () => {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleTrack = async (e) => {
    e.preventDefault();
    const trimmed = orderId.trim();
    if (!trimmed) {
      setError("Please enter your Order ID (e.g., ORD-2026-1).");
      setOrder(null);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setOrder(null);
      const res = await axios.get(`${API}/api/orders/track/${encodeURIComponent(trimmed)}`);
      setOrder(res.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setError(
          `No order found with ID "${trimmed}". Please check your Order ID and try again.`
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to fetch order status right now. Please try again later."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const currentStepIndex = order
    ? ORDER_STEPS.findIndex(
        (step) => step.key.toLowerCase() === String(order.status || "").toLowerCase()
      )
    : -1;

  const customerName = order?.customerName || order?.customer?.name || "Valued Customer";
  const price = Number(order?.price ?? 0);
  const advance = Number(order?.advance ?? 0);
  const balance =
    order?.balance !== undefined && order?.balance !== null
      ? Number(order.balance)
      : Math.max(price - advance, 0);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-900 to-indigo-900 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Track Your <span className="text-amber-400">Order</span>
          </h1>
          <p className="text-gray-300 max-w-2xl mx-auto text-lg">
            Enter your Order ID to check the live stitching progress, delivery
            date, and payment summary of your outfit.
          </p>
        </div>
      </section>

      {/* Search & Result Section */}
      <section className="py-14 sm:py-20 bg-gray-50 min-h-[55vh]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search Card */}
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8 mb-8">
            <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-grow">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  placeholder="Enter Order ID (e.g., ORD-2026-1)"
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none transition-all text-slate-900"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3.5 bg-amber-500 text-slate-900 font-semibold rounded-xl hover:bg-amber-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0 shadow-sm"
              >
                {loading ? "Tracking..." : "Track Order"}
              </button>
            </form>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
              <div className="inline-block w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-500 mt-4">Fetching your order details...</p>
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex items-start gap-4 text-red-800">
              <FaExclamationCircle className="text-red-500 text-2xl shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-base mb-1">Order Not Found</h3>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          {/* Order Result */}
          {!loading && order && (
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
              {/* Header */}
              <div className="bg-slate-900 px-6 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <p className="text-amber-400 text-xs uppercase tracking-wider font-semibold mb-1">
                    Order ID
                  </p>
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-2xl font-bold text-white">
                      {order.orderId}
                    </h2>
                    {order.isUrgent && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-red-500 text-white">
                        <FaBolt size={10} /> Urgent
                      </span>
                    )}
                  </div>
                </div>
                <div className="sm:text-right">
                  <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">
                    Current Status
                  </p>
                  <span className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold bg-amber-500 text-slate-900">
                    {order.status}
                  </span>
                </div>
              </div>

              {/* Progress Stepper */}
              <div className="px-6 sm:px-8 py-8 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-6">
                  Stitching Progress
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                  {ORDER_STEPS.map((step, index) => {
                    const Icon = step.icon;
                    const isCompleted = currentStepIndex > index;
                    const isCurrent = currentStepIndex === index;
                    const isActiveOrDone = isCompleted || isCurrent;

                    return (
                      <div
                        key={step.key}
                        className={`relative flex flex-col items-center text-center p-3 rounded-xl border transition-all ${
                          isCurrent
                            ? "bg-amber-50 border-amber-400 shadow-sm"
                            : isCompleted
                            ? "bg-emerald-50 border-emerald-200"
                            : "bg-gray-50 border-gray-200 opacity-60"
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                            isCurrent
                              ? "bg-amber-500 text-slate-900"
                              : isCompleted
                              ? "bg-emerald-500 text-white"
                              : "bg-gray-200 text-gray-500"
                          }`}
                        >
                          {isCompleted ? <FaCheck size={14} /> : <Icon size={16} />}
                        </div>
                        <span
                          className={`text-sm font-semibold ${
                            isActiveOrDone ? "text-slate-900" : "text-gray-500"
                          }`}
                        >
                          {step.label}
                        </span>
                        <span className="text-xs text-gray-500 mt-0.5">
                          {isCurrent
                            ? "In Progress"
                            : isCompleted
                            ? "Completed"
                            : "Upcoming"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Order Details */}
              <div className="px-6 sm:px-8 py-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                    Outfit & Schedule
                  </h3>
                  <div className="bg-gray-50 rounded-xl p-4 space-y-3 text-sm">
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-500">Customer Name</span>
                      <span className="font-semibold text-slate-900 text-right">
                        {customerName}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-500">Dress Type</span>
                      <span className="font-semibold text-slate-900 text-right">
                        {order.dressType || "—"}
                      </span>
                    </div>
                    {order.workType && (
                      <div className="flex justify-between gap-4">
                        <span className="text-gray-500">Work / Pattern</span>
                        <span className="font-semibold text-slate-900 text-right">
                          {order.workType}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-500">Order Date</span>
                      <span className="font-medium text-slate-900 text-right">
                        {formatDate(order.orderDate || order.createdAt)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-500">Expected Delivery</span>
                      <span className="font-semibold text-amber-600 text-right">
                        {formatDate(order.deliveryDate)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Payment Summary */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                    Payment Summary
                  </h3>
                  <div className="bg-gray-50 rounded-xl p-4 space-y-3 text-sm">
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-500">Total Amount</span>
                      <span className="font-semibold text-slate-900">
                        {formatCurrency(price)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-500">Advance Paid</span>
                      <span className="font-semibold text-emerald-600">
                        {formatCurrency(advance)}
                      </span>
                    </div>
                    <div className="border-t border-gray-200 pt-3 flex justify-between gap-4 text-base">
                      <span className="font-semibold text-slate-900">Balance Due</span>
                      <span
                        className={`font-bold ${
                          balance > 0 ? "text-amber-600" : "text-emerald-600"
                        }`}
                      >
                        {formatCurrency(balance)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default TrackOrder;
