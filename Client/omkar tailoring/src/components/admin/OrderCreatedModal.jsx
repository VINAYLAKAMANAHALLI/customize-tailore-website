import React from "react";
import toast from "react-hot-toast";
import {
  FaCheckCircle,
  FaCopy,
  FaPrint,
  FaTimes,
  FaWhatsapp,
  FaLink,
} from "react-icons/fa";

const OrderCreatedModal = ({
  order,
  isEmbroidery = false,
  autoWhatsApp = false,
  onToggleAutoWhatsApp,
  onWhatsApp,
  onPrint,
  onCopy,
  onClose,
}) => {
  if (!order) return null;

  const displayId = isEmbroidery ? order.trackingId : order.orderId;
  const price = Number(order.price) || 0;
  const advance = Number(order.advance) || 0;
  const balance =
    order.balance !== undefined && order.balance !== null
      ? Number(order.balance)
      : price - advance;
  const delivery = order.deliveryDate
    ? new Date(order.deliveryDate).toLocaleDateString("en-IN")
    : "To be confirmed";
  const trackUrl = `${window.location.origin}/track-order?id=${encodeURIComponent(
    displayId || ""
  )}`;

  const copyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied!`);
    } catch {
      toast.error(`Failed to copy ${label.toLowerCase()}`);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-border-theme space-y-5 animate-fade-up">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <FaCheckCircle size={22} />
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-ink">
                {isEmbroidery ? "Embroidery Order Created!" : "Order Created!"}
              </h3>
              <p className="text-xs text-muted">
                Ready to share tracking ID & bill with the customer.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-muted hover:bg-gray-100"
            aria-label="Close"
          >
            <FaTimes />
          </button>
        </div>

        {/* Tracking ID & Copy */}
        <div className="bg-blush/60 border border-border-theme rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted font-semibold">
              {isEmbroidery ? "Tracking ID" : "Order ID"}
            </p>
            <p className="font-mono text-lg font-bold text-primary">
              {displayId}
            </p>
          </div>
          <button
            type="button"
            onClick={() => copyText(displayId, "Order ID")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-border-theme rounded-xl text-xs font-semibold text-ink hover:bg-ivory"
          >
            <FaCopy size={12} /> Copy ID
          </button>
        </div>

        {/* Customer & Item Summary */}
        <div className="grid grid-cols-2 gap-3 text-sm bg-ivory/70 rounded-2xl p-4 border border-border-theme">
          <div>
            <p className="text-[11px] text-muted uppercase">Customer</p>
            <p className="font-semibold text-ink">
              {order.customer?.name || "Walk-in Customer"}
            </p>
            {order.customer?.phone && (
              <p className="text-xs text-muted">{order.customer.phone}</p>
            )}
          </div>
          <div>
            <p className="text-[11px] text-muted uppercase">Delivery Date</p>
            <p className="font-semibold text-ink">{delivery}</p>
          </div>
          <div className="col-span-2 pt-2 border-t border-border-theme/70">
            <p className="text-[11px] text-muted uppercase">
              {isEmbroidery ? "Work & Design" : "Dress & Work"}
            </p>
            <p className="font-medium text-ink">
              {isEmbroidery
                ? `${order.workCategory || order.workType || "Aari Work"} — Design #${order.designNumber || "—"} (${order.blouseColor || "—"} / ${order.sareeColor || "—"})`
                : `${order.dressType || "Custom Stitching"}${order.workType ? ` (${order.workType})` : ""}`}
            </p>
          </div>
        </div>

        {/* Bill Summary */}
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-xl bg-gray-50 border border-gray-200 p-3">
            <p className="text-[11px] text-muted uppercase">Total</p>
            <p className="text-base font-bold text-ink">
              ₹{price.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
            <p className="text-[11px] text-emerald-700 uppercase">Advance</p>
            <p className="text-base font-bold text-emerald-700">
              ₹{advance.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
            <p className="text-[11px] text-amber-800 uppercase">Balance</p>
            <p className="text-base font-bold text-amber-800">
              ₹{balance.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        {/* Direct Tracking Link */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <FaLink className="text-primary shrink-0" />
            <span className="truncate text-muted font-mono">{trackUrl}</span>
          </div>
          <button
            type="button"
            onClick={() => copyText(trackUrl, "Tracking link")}
            className="text-primary font-semibold hover:underline shrink-0"
          >
            Copy Link
          </button>
        </div>

        {/* Auto-dispatch preference */}
        {onToggleAutoWhatsApp && (
          <label className="flex items-center gap-2.5 text-xs text-muted cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoWhatsApp}
              onChange={(e) => onToggleAutoWhatsApp(e.target.checked)}
              className="w-4 h-4 accent-emerald-600 rounded"
            />
            Auto-open WhatsApp bill immediately when a new order is created
          </label>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onWhatsApp(order)}
            className="sm:col-span-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors text-sm"
          >
            <FaWhatsapp size={16} /> WhatsApp
          </button>
          <button
            type="button"
            onClick={() => onPrint(order)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 btn-primary rounded-xl text-sm"
          >
            <FaPrint size={14} /> Print Bill
          </button>
          <button
            type="button"
            onClick={() => onCopy(order)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 text-ink font-semibold rounded-xl hover:bg-gray-200 transition-colors text-sm"
          >
            <FaCopy size={13} /> Copy Bill
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderCreatedModal;
