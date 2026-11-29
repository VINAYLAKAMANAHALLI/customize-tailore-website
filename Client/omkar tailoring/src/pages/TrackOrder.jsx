import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  FaSearch,
  FaCheckCircle,
  FaClock,
  FaBolt,
  FaWhatsapp,
  FaPalette,
  FaPencilRuler,
  FaStar,
} from "react-icons/fa";
import { GiScissors, GiSewingMachine, GiDress } from "react-icons/gi";
import { useSettings } from "../context/SettingsContext";
import { webApis } from "../api/apiService";
import PageHeader from "../components/common/PageHeader";

const TAILORING_STEPS = [
  { key: "Pending", label: "Order Received", icon: <FaClock /> },
  { key: "Cutting", label: "Cutting", icon: <GiScissors /> },
  { key: "Stitching", label: "Stitching", icon: <GiSewingMachine /> },
  { key: "Ready", label: "Ready for Pickup", icon: <GiDress /> },
  { key: "Delivered", label: "Delivered", icon: <FaCheckCircle /> },
];

const EMBROIDERY_STEPS = [
  { key: "Pending", label: "Order Received", icon: <FaClock /> },
  { key: "Tracing", label: "Tracing", icon: <FaPencilRuler /> },
  { key: "Working", label: "Working", icon: <FaPalette /> },
  { key: "Finishing", label: "Finishing", icon: <FaStar /> },
  { key: "Ready", label: "Ready for Pickup", icon: <GiDress /> },
  { key: "Delivered", label: "Delivered", icon: <FaCheckCircle /> },
];

const TrackOrder = () => {
  const { settings } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const [orderId, setOrderId] = useState(() => searchParams.get("id") || "");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const whatsappClean = (settings.whatsapp || settings.phone || "").replace(/\D/g, "");

  const fetchOrderStatus = useCallback(async (rawId) => {
    const trimmed = String(rawId || "").trim();
    if (!trimmed) {
      setError(
        "Please enter your Order / Tracking ID (e.g. ORD-2026-001 or EMB-2026-001)"
      );
      return;
    }

    try {
      setLoading(true);
      setError("");
      setOrder(null);
      const res = await webApis.trackOrderById(trimmed);
      setOrder(res.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Order not found. Please check your Order / Tracking ID."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const queryId = searchParams.get("id");
    if (queryId && queryId.trim()) {
      setOrderId(queryId.trim());
      fetchOrderStatus(queryId);
    }
  }, [searchParams, fetchOrderStatus]);

  const handleTrack = async (e) => {
    e.preventDefault();
    const trimmed = orderId.trim();
    if (trimmed) {
      setSearchParams({ id: trimmed }, { replace: true });
    }
    await fetchOrderStatus(trimmed);
  };

  const isEmbroidery = order?.orderType === "embroidery";
  const steps = isEmbroidery ? EMBROIDERY_STEPS : TAILORING_STEPS;
  const displayId = order?.trackingId || order?.orderId;

  const currentStepIndex = order
    ? Math.max(
        0,
        steps.findIndex((s) => s.key === order.status)
      )
    : 0;

  return (
    <div className="bg-ivory min-h-screen">
      <PageHeader
        badge="Live Status"
        title="Track Your"
        highlight="Order"
        subtitle="Enter the Order ID shared by our boutique to check your live stitching progress and delivery details."
      />

      <section className="py-14 md:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <form
            onSubmit={handleTrack}
            className="bg-white p-3 sm:p-4 rounded-2xl shadow-md border border-border-theme flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Enter Order / Tracking ID (e.g. ORD-2026-001 or EMB-2026-001)"
              className="input-theme flex-1 font-mono uppercase"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-7 py-3 btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-50"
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
            <div className="mt-8 bg-white rounded-3xl shadow-md border border-border-theme p-6 sm:p-8 space-y-8 animate-fade-up">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-theme pb-5">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-gold">
                    {isEmbroidery ? "Tracking ID" : "Order ID"}
                  </span>
                  <h2 className="font-mono text-2xl font-bold text-ink">
                    {displayId}
                  </h2>
                  <p className="text-sm text-muted mt-1">
                    Customer:{" "}
                    <span className="font-semibold text-ink">
                      {order.customerName}
                    </span>
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className="px-4 py-1.5 rounded-full text-sm font-semibold bg-blush text-primary border border-border-strong">
                    {order.status}
                  </span>
                  {order.isUrgent && (
                    <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                      <FaBolt size={10} /> Urgent Order
                    </span>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-muted mb-5">
                  {isEmbroidery
                    ? "Embroidery & Aari Work Progress"
                    : "Stitching Progress"}
                </h3>
                <div
                  className={`grid grid-cols-2 ${
                    isEmbroidery ? "sm:grid-cols-6" : "sm:grid-cols-5"
                  } gap-3`}
                >
                  {steps.map((step, idx) => {
                    const completed = idx <= currentStepIndex;
                    const active = idx === currentStepIndex;
                    return (
                      <div
                        key={step.key}
                        className={`p-3 rounded-2xl border text-center transition-all ${
                          active
                            ? "bg-blush border-primary text-primary shadow-sm"
                            : completed
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                            : "bg-ivory border-border-theme text-subtle"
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-ivory p-5 rounded-2xl border border-border-theme text-sm">
                {isEmbroidery ? (
                  <>
                    <div>
                      <span className="text-subtle block text-xs">
                        Work Type & Design No.
                      </span>
                      <span className="font-semibold text-ink">
                        {order.workType || "Aari / Embroidery"} —{" "}
                        <span className="font-mono">{order.designNumber}</span>
                      </span>
                    </div>
                    <div>
                      <span className="text-subtle block text-xs">
                        Size (Width × Height)
                      </span>
                      <span className="font-semibold text-ink">
                        {order.width ?? "—"}&quot; × {order.height ?? "—"}&quot;
                      </span>
                    </div>
                    <div>
                      <span className="text-subtle block text-xs">
                        Blouse & Saree Colors
                      </span>
                      <span className="font-semibold text-ink">
                        Blouse: {order.blouseColor || "—"} · Saree:{" "}
                        {order.sareeColor || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-subtle block text-xs">
                        Thread Combination
                      </span>
                      <span className="font-semibold text-ink">
                        {order.threadCombination || "Standard Matching"}
                      </span>
                    </div>
                  </>
                ) : (
                  <div>
                    <span className="text-subtle block text-xs">Outfit</span>
                    <span className="font-semibold text-ink">
                      {order.dressType}
                      {order.workType ? ` — ${order.workType}` : ""}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-subtle block text-xs">
                    Expected Delivery
                  </span>
                  <span className="font-semibold text-ink">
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
                  <span className="text-subtle block text-xs">Order Date</span>
                  <span className="font-medium text-body">
                    {order.orderDate || order.createdAt
                      ? new Date(
                          order.orderDate || order.createdAt
                        ).toLocaleDateString("en-IN")
                      : "—"}
                  </span>
                </div>
                <div className={isEmbroidery ? "sm:col-span-2" : ""}>
                  <span className="text-subtle block text-xs">
                    Payment Summary
                  </span>
                  <span className="font-medium text-body">
                    Total: ₹{order.price} · Paid: ₹{order.advance || 0} ·{" "}
                    <span className="font-bold text-primary">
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
                      isEmbroidery
                        ? `Hello! I am checking on my ${order.workType || "Embroidery"} order ${displayId} (Design ${order.designNumber}).`
                        : `Hello! I am checking on my order ${displayId} (${order.dressType}).`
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
