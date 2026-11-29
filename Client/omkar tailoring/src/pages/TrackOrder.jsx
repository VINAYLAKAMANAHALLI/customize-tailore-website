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
  FaFilePdf,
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

  const escapeHtml = (val = "") =>
    String(val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const handleDownloadBillPdf = () => {
    if (!order) return;
    const printWin = window.open("", "_blank", "width=580,height=800");
    if (!printWin) {
      setError("Please allow popups to download or print your bill PDF.");
      return;
    }

    const total = Number(order.price) || 0;
    const paid = Number(order.advance) || 0;
    const balance =
      order.balance !== undefined && order.balance !== null
        ? Number(order.balance)
        : Math.max(0, total - paid);
    const orderDateStr =
      order.orderDate || order.createdAt
        ? new Date(order.orderDate || order.createdAt).toLocaleDateString("en-IN")
        : "—";
    const deliveryDateStr = order.deliveryDate
      ? new Date(order.deliveryDate).toLocaleDateString("en-IN")
      : "To be confirmed";

    const itemRows = isEmbroidery
      ? `
        <tr><td>Work Category</td><td><strong>${escapeHtml(order.dressType || "Aari / Embroidery")}</strong></td></tr>
        <tr><td>Design Number</td><td><strong>${escapeHtml(order.designNumber || "—")}</strong></td></tr>
        <tr><td>Size (W × H)</td><td>${escapeHtml(order.width ?? "—")}" × ${escapeHtml(order.height ?? "—")}"</td></tr>
        <tr><td>Blouse / Saree Color</td><td>${escapeHtml(order.blouseColor || "—")} / ${escapeHtml(order.sareeColor || "—")}</td></tr>
        <tr><td>Thread Combination</td><td>${escapeHtml(order.threadCombination || "Standard Matching")}</td></tr>
      `
      : `
        <tr><td>Outfit</td><td><strong>${escapeHtml(order.dressType || "Custom Stitching")}</strong></td></tr>
        ${order.workType ? `<tr><td>Work Type</td><td>${escapeHtml(order.workType)}</td></tr>` : ""}
      `;

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Bill - ${escapeHtml(displayId)}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1f2937; margin: 0; padding: 24px; background: #fff; }
    .card { max-width: 520px; margin: 0 auto; border: 1.5px solid #e5d5d8; border-radius: 14px; padding: 24px; }
    .header { text-align: center; border-bottom: 1.5px dashed #d6b4bc; padding-bottom: 14px; margin-bottom: 16px; }
    .shop { font-size: 22px; font-weight: 700; color: #6b1d3a; margin: 0; }
    .sub { font-size: 12px; color: #6b7280; margin: 4px 0 0; }
    .id-bar { display: flex; justify-content: space-between; align-items: center; background: #fdf5f7; padding: 10px 14px; border-radius: 10px; margin-bottom: 16px; }
    .id-val { font-family: monospace; font-size: 16px; font-weight: 700; color: #6b1d3a; }
    .status { font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 999px; background: #fde8ef; color: #6b1d3a; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 16px; }
    td { padding: 7px 4px; border-bottom: 1px solid #f3f4f6; }
    td:first-child { color: #6b7280; width: 42%; }
    .bill-box { background: #faf8f5; border: 1px solid #eadfd2; border-radius: 10px; padding: 12px 14px; }
    .bill-row { display: flex; justify-content: space-between; font-size: 13px; padding: 4px 0; }
    .bill-total { border-top: 1px solid #e5d5d8; margin-top: 6px; padding-top: 8px; font-weight: 700; font-size: 15px; color: ${balance > 0 ? "#b91c1c" : "#047857"}; }
    .footer { text-align: center; font-size: 11px; color: #6b7280; margin-top: 16px; }
    @media print { body { padding: 0; } .card { border: none; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1 class="shop">${escapeHtml(settings.shopName || "Omkar Ladies Tailors")}</h1>
      <p class="sub">${escapeHtml(settings.address || "Madihal, Near Gayakwad Hall, Dharwad")}</p>
      ${settings.phone ? `<p class="sub">Phone: ${escapeHtml(settings.phone)}</p>` : ""}
    </div>
    <div class="id-bar">
      <div>
        <div style="font-size:10px;color:#6b7280;text-transform:uppercase;">${isEmbroidery ? "Tracking ID" : "Order ID"}</div>
        <div class="id-val">${escapeHtml(displayId)}</div>
      </div>
      <span class="status">${escapeHtml(order.status)}</span>
    </div>
    <table>
      <tr><td>Customer Name</td><td><strong>${escapeHtml(order.customerName)}</strong></td></tr>
      <tr><td>Order Date</td><td>${escapeHtml(orderDateStr)}</td></tr>
      <tr><td>Expected Delivery</td><td><strong>${escapeHtml(deliveryDateStr)}</strong></td></tr>
      ${itemRows}
    </table>
    <div class="bill-box">
      <div class="bill-row"><span>Total Amount</span><span>₹${total.toLocaleString("en-IN")}</span></div>
      <div class="bill-row"><span>Advance / Paid</span><span>₹${paid.toLocaleString("en-IN")}</span></div>
      <div class="bill-row bill-total">
        <span>${balance > 0 ? "Balance Due" : "Payment Status"}</span>
        <span>${balance > 0 ? `₹${balance.toLocaleString("en-IN")}` : "PAID IN FULL"}</span>
      </div>
    </div>
    <p class="footer">Thank you for choosing ${escapeHtml(settings.shopName || "Omkar Ladies Tailors")}!</p>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;

    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
  };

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

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadBillPdf}
                  className="inline-flex items-center gap-2 px-6 py-2.5 btn-primary text-sm shadow-sm"
                >
                  <FaFilePdf size={15} /> Download / Print Bill PDF
                </button>
                {whatsappClean && (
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
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default TrackOrder;
