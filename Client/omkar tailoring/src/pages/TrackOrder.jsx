import React, { useState } from "react";
import axios from "axios";
import {
  FaSearch,
  FaCheckCircle,
  FaClock,
  FaBolt,
  FaWhatsapp,
} from "react-icons/fa";
import { GiScissors, GiSewingMachine, GiDress } from "react-icons/gi";
import { useSettings } from "../context/SettingsContext";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const STEPS = [
  { key: "Pending", label: "Order Received", icon: <FaClock /> },
  { key: "Cutting", label: "Cutting", icon: <GiScissors /> },
  { key: "Stitching", label: "Stitching", icon: <GiSewingMachine /> },
  { key: "Ready", label: "Ready for Pickup", icon: <GiDress /> },
  { key: "Delivered", label: "Delivered", icon: <FaCheckCircle /> },
];

const TrackOrder = () => {
  const { settings } = useSettings();
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const whatsappClean = (settings.whatsapp || settings.phone || "").replace(/\D/g, "");

  const handleTrack = async (e) => {
    e.preventDefault();
    const trimmed = orderId.trim();
    if (!trimmed) {
      setError("Please enter your Order ID (e.g. ORD-2026-001)");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setOrder(null);
      const res = await axios.get(
        `${API}/api/orders/track/${encodeURIComponent(trimmed)}`
      );
      setOrder(res.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Order not found. Please check your Order ID."
      );
    } finally {
      setLoading(false);
    }
  };

  const currentStepIndex = order
    ? Math.max(
        0,
        STEPS.findIndex((s) => s.key === order.status)
      )
    : 0;

  return (
    <div className="bg-[#FDFBF7] min-h-screen">
      {/* Header */}
      <section className="bg-gradient-to-br from-[#F9EFEA] via-[#FDFBF7] to-[#F4E6DC] py-16 md:py-24 border-b border-[#EEDFD6]">
        <div className="max-w-7xl mx-auto px-4 text-center animate-fade-up">
          <span className="inline-block px-4 py-1.5 rounded-full bg-white border border-[#E6D4CA] text-[#6B1D3A] text-xs font-semibold uppercase tracking-widest mb-4 shadow-sm">
            Live Status
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#241B20] mb-4">
            Track Your <span className="text-[#6B1D3A]">Order</span>
          </h1>
          <p className="text-[#5E4B56] max-w-xl mx-auto text-base sm:text-lg">
            Enter the Order ID shared by our boutique to check your live
            stitching progress and delivery details.
          </p>
        </div>
      </section>

      {/* Search & Result */}
      <section className="py-14 md:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <form
            onSubmit={handleTrack}
            className="bg-white p-3 sm:p-4 rounded-2xl shadow-md border border-[#EEDFD6] flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Enter Order ID (e.g. ORD-2026-001)"
              className="flex-1 px-4 py-3 rounded-xl border border-[#E6D4CA] bg-[#FDFBF7] focus:ring-2 focus:ring-[#6B1D3A] focus:border-transparent outline-none text-[#241B20] font-mono uppercase"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-7 py-3 bg-[#6B1D3A] text-white font-semibold rounded-xl hover:bg-[#53152C] transition-all inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <FaSearch />
              {loading ? "Checking..." : "Track Order"}
            </button>
          </form>

          {error && (
            <div className="mt-6 bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-2xl text-sm text-center">
              {error}
            </div>
          )}

          {order && (
            <div className="mt-8 bg-white rounded-3xl shadow-md border border-[#EEDFD6] p-6 sm:p-8 space-y-8 animate-fade-up">
              {/* Top Summary */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F2E7E1] pb-5">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#A67C2E]">
                    Order ID
                  </span>
                  <h2 className="font-mono text-2xl font-bold text-[#241B20]">
                    {order.orderId}
                  </h2>
                  <p className="text-sm text-[#5E4B56] mt-1">
                    Customer:{" "}
                    <span className="font-semibold text-[#241B20]">
                      {order.customerName}
                    </span>
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className="px-4 py-1.5 rounded-full text-sm font-semibold bg-[#F9EFEA] text-[#6B1D3A] border border-[#E6D4CA]">
                    {order.status}
                  </span>
                  {order.isUrgent && (
                    <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                      <FaBolt size={10} /> Urgent Order
                    </span>
                  )}
                </div>
              </div>

              {/* Stepper */}
              <div>
                <h3 className="text-sm font-semibold text-[#5E4B56] mb-5">
                  Stitching Progress
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {STEPS.map((step, idx) => {
                    const completed = idx <= currentStepIndex;
                    const active = idx === currentStepIndex;
                    return (
                      <div
                        key={step.key}
                        className={`p-3 rounded-2xl border text-center transition-all ${
                          active
                            ? "bg-[#F9EFEA] border-[#6B1D3A] text-[#6B1D3A] shadow-sm"
                            : completed
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                            : "bg-[#FDFBF7] border-[#EEDFD6] text-[#9A8791]"
                        }`}
                      >
                        <div className="text-xl flex justify-center mb-1.5">
                          {step.icon}
                        </div>
                        <p className="text-xs font-semibold leading-tight">
                          {step.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FDFBF7] p-5 rounded-2xl border border-[#EEDFD6] text-sm">
                <div>
                  <span className="text-[#7A6671] block text-xs">Outfit</span>
                  <span className="font-semibold text-[#241B20]">
                    {order.dressType}
                    {order.workType ? ` — ${order.workType}` : ""}
                  </span>
                </div>
                <div>
                  <span className="text-[#7A6671] block text-xs">
                    Expected Delivery
                  </span>
                  <span className="font-semibold text-[#241B20]">
                    {order.deliveryDate
                      ? new Date(order.deliveryDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "To be confirmed"}
                  </span>
                </div>
                <div>
                  <span className="text-[#7A6671] block text-xs">Order Date</span>
                  <span className="font-medium text-[#3B2C33]">
                    {order.orderDate
                      ? new Date(order.orderDate).toLocaleDateString("en-IN")
                      : "—"}
                  </span>
                </div>
                <div>
                  <span className="text-[#7A6671] block text-xs">
                    Payment Summary
                  </span>
                  <span className="font-medium text-[#3B2C33]">
                    Total: ₹{order.price} · Paid: ₹{order.advance || 0} ·{" "}
                    <span className="font-bold text-[#6B1D3A]">
                      Balance: ₹
                      {order.balance ?? order.price - (order.advance || 0)}
                    </span>
                  </span>
                </div>
              </div>

              {whatsappClean && (
                <div className="text-center pt-2">
                  <a
                    href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
                      `Hello! I am checking on my order ${order.orderId} (${order.dressType}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white rounded-full text-sm font-semibold hover:bg-emerald-700 transition-all shadow-sm"
                  >
                    <FaWhatsapp size={16} /> Message Boutique on WhatsApp
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default TrackOrder;
