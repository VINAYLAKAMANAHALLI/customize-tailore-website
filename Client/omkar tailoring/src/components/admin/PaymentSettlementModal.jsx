import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaCheckCircle, FaRupeeSign, FaTimes, FaWallet } from "react-icons/fa";

const PAYMENT_MODES = ["Cash", "UPI / GPay", "Card"];

const PaymentSettlementModal = ({
  order,
  isEmbroidery = false,
  markDelivered = true,
  onConfirm,
  onClose,
}) => {
  const [option, setOption] = useState("full"); // "full" | "partial" | "credit"
  const [partialAmount, setPartialAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (order) {
      setOption("full");
      setPartialAmount("");
      setPaymentMode("Cash");
    }
  }, [order]);

  if (!order) return null;

  const displayId = isEmbroidery ? order.trackingId : order.orderId;
  const price = Number(order.price) || 0;
  const advance = Number(order.advance) || 0;
  const balance =
    order.balance !== undefined && order.balance !== null
      ? Number(order.balance)
      : Math.max(0, price - advance);

  const handleSubmit = async (e) => {
    e.preventDefault();

    let paidToday = 0;
    if (option === "full") {
      paidToday = balance;
    } else if (option === "partial") {
      const amt = Number(partialAmount);
      if (Number.isNaN(amt) || amt <= 0) {
        toast.error("Enter a valid payment amount greater than 0");
        return;
      }
      if (amt > balance) {
        toast.error(`Amount cannot exceed remaining balance (₹${balance})`);
        return;
      }
      paidToday = amt;
    }

    const newAdvance = advance + paidToday;
    const newStatus = markDelivered ? "Delivered" : order.status;

    try {
      setSaving(true);
      await onConfirm({
        order,
        newAdvance,
        paidToday,
        newStatus,
        paymentMode: paidToday > 0 ? paymentMode : null,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-border-theme space-y-5 animate-fade-up"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <FaWallet size={18} />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-ink">
                {markDelivered
                  ? "Complete Delivery & Payment"
                  : "Collect Balance Payment"}
              </h3>
              <p className="text-xs text-muted font-mono">
                {displayId} · {order.customer?.name || "Walk-in Customer"}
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

        {/* Bill Summary */}
        <div className="grid grid-cols-3 gap-2 text-center bg-ivory/70 p-3 rounded-2xl border border-border-theme">
          <div>
            <p className="text-[11px] text-muted uppercase">Total</p>
            <p className="font-bold text-ink">₹{price.toLocaleString("en-IN")}</p>
          </div>
          <div>
            <p className="text-[11px] text-emerald-700 uppercase">Paid</p>
            <p className="font-bold text-emerald-700">
              ₹{advance.toLocaleString("en-IN")}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-red-600 uppercase">Balance Due</p>
            <p className="font-bold text-red-600">
              ₹{balance.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        {/* Settlement Options */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-ink uppercase tracking-wide">
            Did the customer pay the remaining balance?
          </p>

          <label
            className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
              option === "full"
                ? "border-emerald-500 bg-emerald-50/70"
                : "border-gray-200 hover:bg-gray-50"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <input
                type="radio"
                name="settlement"
                checked={option === "full"}
                onChange={() => setOption("full")}
                className="accent-emerald-600"
              />
              <div>
                <p className="text-sm font-semibold text-ink">
                  Full Balance Paid
                </p>
                <p className="text-xs text-muted">
                  Marks bill 100% Paid (₹0 balance)
                </p>
              </div>
            </div>
            <span className="font-bold text-emerald-700 text-sm">
              +₹{balance.toLocaleString("en-IN")}
            </span>
          </label>

          <label
            className={`block p-3 rounded-xl border cursor-pointer transition-all ${
              option === "partial"
                ? "border-amber-500 bg-amber-50/60"
                : "border-gray-200 hover:bg-gray-50"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <input
                type="radio"
                name="settlement"
                checked={option === "partial"}
                onChange={() => setOption("partial")}
                className="accent-amber-600"
              />
              <div>
                <p className="text-sm font-semibold text-ink">
                  Partial Payment Received
                </p>
                <p className="text-xs text-muted">
                  Enter amount paid now; remaining stays due
                </p>
              </div>
            </div>
            {option === "partial" && (
              <div className="mt-2.5 pl-6 flex items-center gap-2">
                <FaRupeeSign className="text-muted text-xs" />
                <input
                  type="number"
                  min="1"
                  max={balance}
                  step="any"
                  required
                  value={partialAmount}
                  onChange={(e) => setPartialAmount(e.target.value)}
                  placeholder={`Max ₹${balance}`}
                  className="w-full px-3 py-1.5 rounded-lg border border-amber-300 bg-white text-sm outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            )}
          </label>

          {markDelivered && (
            <label
              className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                option === "credit"
                  ? "border-rose-500 bg-rose-50/70"
                  : "border-gray-200 hover:bg-gray-50"
              }`}
            >
              <input
                type="radio"
                name="settlement"
                checked={option === "credit"}
                onChange={() => setOption("credit")}
                className="accent-rose-600"
              />
              <div>
                <p className="text-sm font-semibold text-ink">
                  Deliver Without Payment (Pay Later)
                </p>
                <p className="text-xs text-rose-700">
                  Row stays highlighted as Unpaid until settled
                </p>
              </div>
            </label>
          )}
        </div>

        {/* Payment Method */}
        {option !== "credit" && (
          <div>
            <p className="text-xs font-medium text-muted mb-1.5">
              Payment Mode
            </p>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPaymentMode(mode)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    paymentMode === mode
                      ? "bg-primary text-white border-primary"
                      : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-sm font-medium hover:bg-gray-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 btn-primary rounded-xl text-sm disabled:opacity-50"
          >
            <FaCheckCircle size={14} />
            {saving
              ? "Saving..."
              : markDelivered
              ? "Confirm & Mark Delivered"
              : "Save Payment"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PaymentSettlementModal;
