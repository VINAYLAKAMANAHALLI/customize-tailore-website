import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { adminApis } from "../../api/apiService";
import { exportToCsv } from "../../utils/validators";
import {
  formatCreatedDateTime,
  getDeliveryMeta,
  getRowHighlightClass,
} from "../../utils/orderHelpers";
import Pagination from "../common/Pagination";
import SkeletonLoader from "../common/SkeletonLoader";
import OrderCreatedModal from "./OrderCreatedModal";
import PaymentSettlementModal from "./PaymentSettlementModal";
import {
  FaPlus,
  FaTrash,
  FaEdit,
  FaTimes,
  FaCopy,
  FaWhatsapp,
  FaSearch,
  FaPrint,
  FaDownload,
  FaMagic,
  FaPalette,
  FaCheckCircle,
} from "react-icons/fa";

const WORK_TYPES = ["Aari Work", "Embroidery"];

const STATUSES = [
  "Pending",
  "Tracing",
  "Working",
  "Finishing",
  "Ready",
  "Delivered",
];

const statusBadge = {
  Pending: "bg-yellow-100 text-yellow-800",
  Tracing: "bg-orange-100 text-orange-800",
  Working: "bg-blue-100 text-blue-800",
  Finishing: "bg-indigo-100 text-indigo-800",
  Ready: "bg-purple-100 text-purple-800",
  Delivered: "bg-emerald-100 text-emerald-800",
};

const SIZE_PRESETS = ["6", "8", "9", "10", "11", "12", "14"];

const COLOR_SWATCHES = [
  { name: "Maroon", hex: "#800000" },
  { name: "Red", hex: "#DC2626" },
  { name: "Gold", hex: "#D4AF37" },
  { name: "Green", hex: "#15803D" },
  { name: "Navy Blue", hex: "#1E3A8A" },
  { name: "Rani Pink", hex: "#DB2777" },
  { name: "Cream/Ivory", hex: "#F5F5DC" },
  { name: "Black", hex: "#111827" },
  { name: "Purple", hex: "#7E22CE" },
  { name: "Peacock Blue", hex: "#0E7490" },
];

const DESIGN_NUMBER_REGEX = /^[A-Za-z0-9\-\s/]+$/;

const toLocalYmd = (dateVal) => {
  if (!dateVal) return "";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const INITIAL_FORM = {
  workType: "Aari Work",
  customer: "",
  designNumber: "",
  width: "10",
  height: "10",
  blouseColor: "",
  sareeColor: "",
  threadCombination: "",
  deliveryDate: "",
  price: "",
  advance: "0",
  status: "Pending",
  notes: "",
};

const AdminEmbroidery = () => {
  const [items, setItems] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [workTypeFilter, setWorkTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [createdOrderModal, setCreatedOrderModal] = useState(null);
  const [settlementModal, setSettlementModal] = useState(null);
  const [autoWhatsApp, setAutoWhatsApp] = useState(
    () => localStorage.getItem("omkar_auto_wa_create") === "true"
  );

  const handleToggleAutoWhatsApp = (checked) => {
    setAutoWhatsApp(checked);
    localStorage.setItem("omkar_auto_wa_create", String(checked));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchCustomers = useCallback(async () => {
    try {
      const res = await adminApis.getAllCustomers({ limit: 500 });
      const payload = res.data;
      setCustomers(Array.isArray(payload) ? payload : payload?.data || []);
    } catch {
      toast.error("Failed to load customers");
    }
  }, []);

  const fetchEmbroideryOrders = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApis.getAllEmbroidery({
        page,
        limit,
        workCategory: workTypeFilter !== "All" ? workTypeFilter : undefined,
        status: statusFilter !== "All" ? statusFilter : undefined,
        search: debouncedSearch || undefined,
      });
      const payload = res.data;

      if (Array.isArray(payload)) {
        setItems(payload);
        setPagination({
          total: payload.length,
          page: 1,
          limit: payload.length || limit,
          totalPages: 1,
        });
      } else {
        const list = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.orders)
          ? payload.orders
          : Array.isArray(payload?.items)
          ? payload.items
          : [];
        const meta = payload?.pagination || {};
        setItems(list);
        setPagination({
          total: meta.total ?? list.length,
          page: meta.page ?? page,
          limit: meta.limit ?? limit,
          totalPages: meta.totalPages ?? 1,
        });
      }
    } catch {
      toast.error("Failed to load embroidery & aari orders");
    } finally {
      setLoading(false);
    }
  }, [page, limit, workTypeFilter, statusFilter, debouncedSearch]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  useEffect(() => {
    fetchEmbroideryOrders();
  }, [fetchEmbroideryOrders]);

  const resetForm = useCallback(() => {
    setForm(INITIAL_FORM);
    setEditingId(null);
    setShowForm(false);
  }, []);

  const {
    priceNum,
    advanceNum,
    isPriceValid,
    isAdvanceValid,
    isAdvanceOverPrice,
    liveBalance,
  } = useMemo(() => {
    const p = Number(form.price);
    const a = Number(form.advance === "" ? 0 : form.advance);
    const pValid = form.price !== "" && !Number.isNaN(p) && p > 0;
    const aValid = !Number.isNaN(a) && a >= 0;
    const over = pValid && aValid && a > p;
    const bal = (Number.isNaN(p) ? 0 : p) - (Number.isNaN(a) ? 0 : a);
    return {
      priceNum: p,
      advanceNum: a,
      isPriceValid: pValid,
      isAdvanceValid: aValid,
      isAdvanceOverPrice: over,
      liveBalance: bal,
    };
  }, [form.price, form.advance]);

  const handleSuggestThread = () => {
    const blouse = form.blouseColor.trim();
    const saree = form.sareeColor.trim();
    const accent = form.workType === "Aari Work" ? "Gold Zari" : "Silk Zari";

    let suggestion = "";
    if (blouse && saree && blouse.toLowerCase() !== saree.toLowerCase()) {
      suggestion = `${accent} + ${blouse} + ${saree} Resham`;
    } else if (blouse) {
      suggestion = `${accent} + ${blouse} Resham + Copper Cutdana`;
    } else if (saree) {
      suggestion = `${accent} + ${saree} Resham + Antique Beads`;
    } else {
      suggestion = `${accent} + Antique Copper + Matching Resham`;
    }

    setForm((prev) => ({ ...prev, threadCombination: suggestion }));
    toast.success("Suggested matching thread combination");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const designTrimmed = form.designNumber.trim();
    if (!designTrimmed) {
      toast.error("Design number is required");
      return;
    }
    if (!DESIGN_NUMBER_REGEX.test(designTrimmed)) {
      toast.error(
        "Design number can only contain letters, numbers, spaces, '-' and '/'"
      );
      return;
    }

    const widthNum = Number(form.width);
    const heightNum = Number(form.height);
    if (Number.isNaN(widthNum) || widthNum < 0.5 || widthNum > 100) {
      toast.error("Width must be between 0.5 and 100 inches");
      return;
    }
    if (Number.isNaN(heightNum) || heightNum < 0.5 || heightNum > 100) {
      toast.error("Height must be between 0.5 and 100 inches");
      return;
    }

    if (form.blouseColor.trim().length < 2) {
      toast.error("Blouse color must be at least 2 characters");
      return;
    }
    if (form.sareeColor.trim().length < 2) {
      toast.error("Saree color must be at least 2 characters");
      return;
    }
    if (!isPriceValid) {
      toast.error("Price must be greater than 0");
      return;
    }
    if (!isAdvanceValid) {
      toast.error("Advance cannot be negative");
      return;
    }
    if (isAdvanceOverPrice) {
      toast.error("Advance cannot exceed total price");
      return;
    }

    const payload = {
      workCategory: form.workType,
      designNumber: designTrimmed,
      width: widthNum,
      height: heightNum,
      blouseColor: form.blouseColor.trim(),
      sareeColor: form.sareeColor.trim(),
      threadCombination: form.threadCombination.trim(),
      price: priceNum,
      advance: advanceNum,
      status: form.status,
      notes: form.notes.trim(),
    };

    if (form.customer) payload.customer = form.customer;
    if (form.deliveryDate) payload.deliveryDate = form.deliveryDate;

    try {
      setSubmitting(true);
      if (editingId) {
        await adminApis.updateEmbroidery(editingId, payload);
        toast.success("Embroidery order updated");
        fetchEmbroideryOrders();
      } else {
        const res = await adminApis.createEmbroidery(payload);
        toast.success("Embroidery order created");
        const rawOrder = res.data?.order || res.data;
        if (rawOrder) {
          const matchedCustomer =
            customers.find((c) => c._id === (rawOrder.customer?._id || rawOrder.customer)) ||
            (typeof rawOrder.customer === "object" ? rawOrder.customer : null);
          const enrichedOrder = {
            ...rawOrder,
            customer: matchedCustomer,
          };
          setCreatedOrderModal(enrichedOrder);
          if (autoWhatsApp) {
            handleWhatsAppShare(enrichedOrder);
          }
        }
        if (page !== 1) {
          setPage(1);
        } else {
          fetchEmbroideryOrders();
        }
      }
      resetForm();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to save embroidery order"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    const targetItem = items.find((item) => item._id === id);
    if (status === "Delivered" && targetItem) {
      const currentBalance =
        targetItem.balance ??
        (Number(targetItem.price) || 0) - (Number(targetItem.advance) || 0);
      if (currentBalance > 0) {
        setSettlementModal({ order: targetItem, markDelivered: true });
        return;
      }
    }

    try {
      await adminApis.updateEmbroideryStatus(id, status);
      setItems((prev) =>
        prev.map((item) => (item._id === id ? { ...item, status } : item))
      );
      if (status === "Ready" && targetItem) {
        const updatedItem = { ...targetItem, status: "Ready" };
        toast(
          (t) => (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">
                Marked Ready! Notify {updatedItem.customer?.name || "customer"}?
              </span>
              <button
                type="button"
                onClick={() => {
                  toast.dismiss(t.id);
                  handleWhatsAppShare(updatedItem);
                }}
                className="px-2.5 py-1 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 shrink-0"
              >
                WhatsApp
              </button>
            </div>
          ),
          { duration: 6000 }
        );
      } else {
        toast.success(`Status updated to ${status}`);
      }
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleSettlementConfirm = async ({
    order,
    newAdvance,
    paidToday,
    newStatus,
    paymentMode,
  }) => {
    try {
      const payload = {
        advance: newAdvance,
        status: newStatus,
      };
      if (paidToday > 0 && paymentMode) {
        const stamp = new Date().toLocaleDateString("en-IN");
        const entry = `[Paid ₹${paidToday} via ${paymentMode} on ${stamp}]`;
        payload.notes = order.notes ? `${order.notes} | ${entry}` : entry;
      }

      const res = await adminApis.updateEmbroidery(order._id, payload);
      const updated = res.data?.order || {
        ...order,
        advance: newAdvance,
        balance: (Number(order.price) || 0) - newAdvance,
        status: newStatus,
        ...(payload.notes ? { notes: payload.notes } : {}),
      };
      const mergedItem = { ...order, ...updated, customer: order.customer };

      setItems((prev) =>
        prev.map((item) => (item._id === order._id ? mergedItem : item))
      );
      setSettlementModal(null);

      if (paidToday > 0) {
        toast(
          (t) => (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">
                Payment ₹{paidToday} saved! Send updated bill?
              </span>
              <button
                type="button"
                onClick={() => {
                  toast.dismiss(t.id);
                  handleWhatsAppShare(mergedItem);
                }}
                className="px-2.5 py-1 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 shrink-0"
              >
                WhatsApp
              </button>
            </div>
          ),
          { duration: 6000 }
        );
      } else {
        toast.success("Order marked Delivered (balance still pending)");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update payment");
    }
  };

  const handleEdit = (item) => {
    setForm({
      workType: item.workCategory || item.workType || "Aari Work",
      customer: item.customer?._id || "",
      designNumber: item.designNumber || "",
      width: String(item.width ?? "10"),
      height: String(item.height ?? "10"),
      blouseColor: item.blouseColor || "",
      sareeColor: item.sareeColor || "",
      threadCombination: item.threadCombination || "",
      deliveryDate: item.deliveryDate ? item.deliveryDate.slice(0, 10) : "",
      price: item.price ?? "",
      advance: item.advance ?? "0",
      status: item.status || "Pending",
      notes: item.notes || "",
    });
    setEditingId(item._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = useCallback(
    async (id) => {
      if (!window.confirm("Delete this embroidery/aari order?")) return;
      try {
        await adminApis.deleteEmbroidery(id);
        toast.success("Order deleted");
        if (items.length === 1 && page > 1) {
          setPage((p) => Math.max(1, p - 1));
        } else {
          fetchEmbroideryOrders();
        }
      } catch {
        toast.error("Failed to delete order");
      }
    },
    [items.length, page, fetchEmbroideryOrders]
  );

  const buildInvoiceMessage = (item) => {
    const trackingId = item.trackingId || item.orderId || "—";
    const balance = item.balance ?? item.price - (item.advance || 0);
    const delivery = item.deliveryDate
      ? new Date(item.deliveryDate).toLocaleDateString("en-IN")
      : "To be confirmed";
    const trackUrl = `${window.location.origin}/track-order?id=${encodeURIComponent(
      trackingId
    )}`;

    return [
      `*Omkar Ladies Tailoring — ${item.workCategory || item.workType || "Embroidery"} Invoice*`,
      `Hello ${item.customer?.name || "Customer"},`,
      `Tracking ID: ${trackingId}`,
      `Work Type: ${item.workCategory || item.workType || "Aari Work"}`,
      `Design No.: ${item.designNumber || "—"}`,
      `Size (W × H): ${item.width ?? "—"}" × ${item.height ?? "—"}"`,
      `Blouse Color: ${item.blouseColor || "—"}`,
      `Saree Color: ${item.sareeColor || "—"}`,
      `Thread Combination: ${item.threadCombination || "Standard Matching"}`,
      `Status: ${item.status}`,
      `Delivery Date: ${delivery}`,
      `--- Final Bill ---`,
      `Total: ₹${item.price}`,
      `Advance Paid: ₹${item.advance || 0}`,
      `Balance Due: ₹${balance}`,
      `Track your order anytime: ${trackUrl}`,
    ].join("\n");
  };

  const handleCopyInvoice = async (item) => {
    try {
      await navigator.clipboard.writeText(buildInvoiceMessage(item));
      toast.success("Invoice message copied!");
    } catch {
      toast.error("Failed to copy invoice message");
    }
  };

  const handleWhatsAppShare = (item) => {
    const msg = buildInvoiceMessage(item);
    const rawPhone = item.customer?.phone || "";
    const cleanedPhone = rawPhone.replace(/\D/g, "");

    if (!cleanedPhone) {
      toast("No customer phone — opening WhatsApp contact picker");
      window.open(
        `https://wa.me/?text=${encodeURIComponent(msg)}`,
        "_blank",
        "noopener,noreferrer"
      );
      return;
    }

    const formattedPhone =
      cleanedPhone.length === 10 ? `91${cleanedPhone}` : cleanedPhone;

    window.open(
      `https://wa.me/${formattedPhone}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handlePrintInvoice = (item) => {
    const printWin = window.open("", "_blank", "width=500,height=760");
    if (!printWin) {
      toast.error("Please allow popups to print invoice");
      return;
    }

    const trackingId = item.trackingId || item.orderId || "—";
    const balance = item.balance ?? item.price - (item.advance || 0);
    const delivery = item.deliveryDate
      ? new Date(item.deliveryDate).toLocaleDateString("en-IN")
      : "To be confirmed";

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Invoice - ${escapeHtml(trackingId)}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #111827; padding: 20px; max-width: 440px; margin: 0 auto; }
    .header { text-align: center; border-bottom: 2px dashed #d97706; padding-bottom: 10px; margin-bottom: 14px; }
    .header h1 { margin: 0; font-size: 20px; color: #0f172a; }
    .header p { margin: 4px 0 0; font-size: 12px; color: #6b7280; }
    .badge { display: inline-block; background: #fef3c7; color: #92400e; font-weight: bold; font-size: 11px; padding: 2px 10px; border-radius: 999px; margin-top: 6px; }
    .section { margin-bottom: 14px; font-size: 13px; border-bottom: 1px solid #f3f4f6; padding-bottom: 10px; }
    .row { display: flex; justify-content: space-between; gap: 12px; padding: 3px 0; }
    .label { color: #6b7280; }
    .totals { border-top: 2px dashed #d1d5db; padding-top: 10px; margin-top: 12px; font-size: 14px; }
    .balance { font-size: 16px; font-weight: bold; color: #b91c1c; margin-top: 4px; }
    .footer { text-align: center; margin-top: 18px; font-size: 11px; color: #6b7280; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <h1>Omkar Ladies Tailoring</h1>
    <p>Embroidery &amp; Aari Work Invoice</p>
    <div class="badge">${escapeHtml(item.workCategory || item.workType || "Aari Work")}</div>
  </div>

  <div class="section">
    <div class="row"><span class="label">Tracking ID:</span><strong>${escapeHtml(trackingId)}</strong></div>
    <div class="row"><span class="label">Customer:</span><strong>${escapeHtml(item.customer?.name || "Walk-in")}</strong></div>
    ${item.customer?.phone ? `<div class="row"><span class="label">Phone:</span><span>${escapeHtml(item.customer.phone)}</span></div>` : ""}
    <div class="row"><span class="label">Status:</span><span>${escapeHtml(item.status)}</span></div>
    <div class="row"><span class="label">Delivery Date:</span><strong>${escapeHtml(delivery)}</strong></div>
  </div>

  <div class="section">
    <div class="row"><span class="label">Design Number:</span><strong>${escapeHtml(item.designNumber || "—")}</strong></div>
    <div class="row"><span class="label">Size (W × H):</span><strong>${escapeHtml(item.width ?? "—")}" × ${escapeHtml(item.height ?? "—")}"</strong></div>
    <div class="row"><span class="label">Blouse Color:</span><span>${escapeHtml(item.blouseColor || "—")}</span></div>
    <div class="row"><span class="label">Saree Color:</span><span>${escapeHtml(item.sareeColor || "—")}</span></div>
    <div class="row"><span class="label">Thread Combination:</span><span>${escapeHtml(item.threadCombination || "Standard Matching")}</span></div>
    ${item.notes ? `<div class="row"><span class="label">Notes:</span><span>${escapeHtml(item.notes)}</span></div>` : ""}
  </div>

  <div class="totals">
    <div class="row"><span class="label">Total Bill:</span><strong>₹${escapeHtml(item.price)}</strong></div>
    <div class="row"><span class="label">Advance Paid:</span><span>₹${escapeHtml(item.advance || 0)}</span></div>
    <div class="row balance"><span>Balance Due:</span><span>₹${escapeHtml(balance)}</span></div>
  </div>

  <div class="footer">Thank you for choosing Omkar Ladies Tailoring!</div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;

    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
  };

  const todayYmd = useMemo(() => toLocalYmd(new Date()), []);

  const handleExportCsv = useCallback(() => {
    if (items.length === 0) {
      toast.error("No embroidery orders to export");
      return;
    }

    const headers = [
      { key: "trackingId", label: "Tracking ID" },
      { key: "workType", label: "Work Type" },
      { key: "designNumber", label: "Design No." },
      { key: "customerName", label: "Customer Name" },
      { key: "customerPhone", label: "Customer Phone" },
      { key: "width", label: "Width (in)" },
      { key: "height", label: "Height (in)" },
      { key: "blouseColor", label: "Blouse Color" },
      { key: "sareeColor", label: "Saree Color" },
      { key: "threadCombination", label: "Thread Combination" },
      { key: "price", label: "Price" },
      { key: "advance", label: "Advance" },
      { key: "balance", label: "Balance" },
      { key: "deliveryDate", label: "Delivery Date" },
      { key: "status", label: "Status" },
      { key: "notes", label: "Notes" },
    ];

    const rows = items.map((item) => ({
      trackingId: item.trackingId || item.orderId || "",
      workType: item.workCategory || item.workType || "",
      designNumber: item.designNumber || "",
      customerName: item.customer?.name || "Walk-in",
      customerPhone: item.customer?.phone || "",
      width: item.width ?? "",
      height: item.height ?? "",
      blouseColor: item.blouseColor || "",
      sareeColor: item.sareeColor || "",
      threadCombination: item.threadCombination || "",
      price: item.price ?? 0,
      advance: item.advance ?? 0,
      balance: item.balance ?? item.price - (item.advance || 0),
      deliveryDate: item.deliveryDate ? toLocalYmd(item.deliveryDate) : "",
      status: item.status || "",
      notes: item.notes || "",
    }));

    exportToCsv(`embroidery-aari-${todayYmd}.csv`, rows, headers);
    toast.success(`Exported ${rows.length} record(s)`);
  }, [items, todayYmd]);

  const handleLimitChange = useCallback((newLimit) => {
    setLimit(newLimit);
    setPage(1);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FaPalette className="text-amber-500" />
            Embroidery &amp; Aari Work
          </h2>
          <p className="text-sm text-gray-500">
            Manage Aari &amp; Embroidery orders, design numbers, dimensions, thread matching, and invoices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-slate-700 font-medium rounded-lg border border-gray-300 hover:bg-gray-50 transition-all"
          >
            <FaDownload /> Export CSV
          </button>

          <button
            type="button"
            onClick={() => {
              if (showForm) resetForm();
              else setShowForm(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500 text-slate-900 font-semibold rounded-lg hover:bg-amber-600 transition-all shadow-sm"
          >
            {showForm ? <FaTimes /> : <FaPlus />}
            {showForm ? "Close Form" : "New Embroidery Order"}
          </button>
        </div>
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-semibold text-lg text-slate-900">
              {editingId
                ? "Edit Embroidery / Aari Order"
                : "Create New Embroidery / Aari Order"}
            </h3>
            <span className="text-xs text-gray-400">
              Fields marked * are required
            </span>
          </div>

          {/* Work Type Toggle */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Work Type *
            </label>
            <div className="grid grid-cols-2 gap-3 max-w-md">
              {WORK_TYPES.map((type) => {
                const active = form.workType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, workType: type }))}
                    className={`py-2.5 px-4 rounded-xl border text-sm font-semibold transition-all ${
                      active
                        ? "bg-amber-500 border-amber-500 text-slate-900 shadow-sm"
                        : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Customer & Design Number */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Customer
              </label>
              <select
                value={form.customer}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, customer: e.target.value }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value="">Walk-in Customer</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} — {c.phone}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Design Number * (Alphabets + Numbers)
              </label>
              <input
                type="text"
                required
                value={form.designNumber}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, designNumber: e.target.value }))
                }
                placeholder="e.g. A-104 or EMB-22B"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono uppercase outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>

          {/* Width & Height */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Width (inches) *
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {SIZE_PRESETS.map((val) => (
                  <button
                    key={`w-${val}`}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, width: val }))
                    }
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                      String(form.width) === val
                        ? "bg-amber-500 border-amber-500 text-slate-900"
                        : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {val}&quot;
                  </button>
                ))}
              </div>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="100"
                required
                value={form.width}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, width: e.target.value }))
                }
                placeholder="0.5 - 100"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Height (inches) *
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {SIZE_PRESETS.map((val) => (
                  <button
                    key={`h-${val}`}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, height: val }))
                    }
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                      String(form.height) === val
                        ? "bg-amber-500 border-amber-500 text-slate-900"
                        : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {val}&quot;
                  </button>
                ))}
              </div>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="100"
                required
                value={form.height}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, height: e.target.value }))
                }
                placeholder="0.5 - 100"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>

          {/* Blouse & Saree Colors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Blouse Color *
              </label>
              <input
                type="text"
                required
                value={form.blouseColor}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, blouseColor: e.target.value }))
                }
                placeholder="e.g. Maroon"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-400 mb-2"
              />
              <div className="flex flex-wrap gap-1.5">
                {COLOR_SWATCHES.map((swatch) => (
                  <button
                    key={`blouse-${swatch.name}`}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, blouseColor: swatch.name }))
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border transition-all ${
                      form.blouseColor.toLowerCase() ===
                      swatch.name.toLowerCase()
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/20"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    {swatch.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Saree Color
              </label>
              <input
                type="text"
                value={form.sareeColor}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, sareeColor: e.target.value }))
                }
                placeholder="e.g. Gold"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-400 mb-2"
              />
              <div className="flex flex-wrap gap-1.5">
                {COLOR_SWATCHES.map((swatch) => (
                  <button
                    key={`saree-${swatch.name}`}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, sareeColor: swatch.name }))
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border transition-all ${
                      form.sareeColor.toLowerCase() ===
                      swatch.name.toLowerCase()
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/20"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    {swatch.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Thread Combination + Suggest Button */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <label className="block text-sm font-medium text-gray-700">
                Thread Combination
              </label>
              <button
                type="button"
                onClick={handleSuggestThread}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold hover:bg-amber-100 transition-all"
              >
                <FaMagic size={11} /> Suggest Matching Thread
              </button>
            </div>
            <input
              type="text"
              value={form.threadCombination}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  threadCombination: e.target.value,
                }))
              }
              placeholder="e.g. Gold Zari + Maroon + Cream Resham"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          {/* Delivery Date, Price, Advance, Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Delivery Date
              </label>
              <input
                type="date"
                value={form.deliveryDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, deliveryDate: e.target.value }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total Price (₹) *
              </label>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={form.price}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, price: e.target.value }))
                }
                placeholder="e.g. 2500"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Advance Paid (₹)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={form.advance}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, advance: e.target.value }))
                }
                placeholder="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, status: e.target.value }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-400"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Live Final Bill / Balance Due Preview */}
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm text-slate-700">
              <span className="font-semibold text-slate-900">
                Final Bill Preview:
              </span>{" "}
              Total{" "}
              <strong>₹{isPriceValid ? priceNum : 0}</strong> · Advance{" "}
              <strong>₹{isAdvanceValid ? advanceNum : 0}</strong>
            </div>
            <div className="text-right">
              <span className="text-xs uppercase tracking-wider text-gray-500 block">
                Balance Due
              </span>
              <span
                className={`text-xl font-bold ${
                  isAdvanceOverPrice ? "text-red-600" : "text-slate-900"
                }`}
              >
                ₹{liveBalance}
              </span>
              {isAdvanceOverPrice && (
                <p className="text-xs text-red-600 font-medium">
                  Advance cannot exceed total price
                </p>
              )}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="Neck pattern, sleeve motif, stone work instructions..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={resetForm}
              className="px-5 py-2.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || isAdvanceOverPrice}
              className="px-6 py-2.5 rounded-lg bg-amber-500 text-slate-900 text-sm font-semibold hover:bg-amber-600 disabled:opacity-50"
            >
              {submitting
                ? "Saving..."
                : editingId
                ? "Update Order"
                : "Create Order"}
            </button>
          </div>
        </form>
      )}

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Work Type Filter */}
          <div className="flex flex-wrap items-center gap-2">
            {["All", ...WORK_TYPES].map((wt) => (
              <button
                key={wt}
                type="button"
                onClick={() => {
                  setWorkTypeFilter(wt);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  workTypeFilter === wt
                    ? "bg-slate-900 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {wt}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-80">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search design no., tracking ID, color, customer..."
              className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
        </div>

        {/* Status Filter */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-gray-100">
          {["All", ...STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                statusFilter === st
                  ? "bg-amber-500 text-slate-900 font-semibold"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table / List View */}
      {loading ? (
        <SkeletonLoader type="table" rows={6} />
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-10 text-center text-gray-500 text-sm">
          No embroidery or aari orders found.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 text-xs uppercase border-b border-gray-100">
                <tr>
                  <th className="px-4 py-3">Sl. No.</th>
                  <th className="px-4 py-3">Tracking ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Work &amp; Design No.</th>
                  <th className="px-4 py-3">Size (W × H)</th>
                  <th className="px-4 py-3">Colors &amp; Thread</th>
                  <th className="px-4 py-3">Final Bill</th>
                  <th className="px-4 py-3">Delivery</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((item, index) => {
                  const balance =
                    item.balance ?? item.price - (item.advance || 0);
                  const trackingId = item.trackingId || item.orderId || "—";
                  const deliveryMeta = getDeliveryMeta(
                    item.deliveryDate,
                    item.status
                  );
                  const rowHighlight = getRowHighlightClass(
                    item.status,
                    balance,
                    deliveryMeta
                  );
                  return (
                    <tr key={item._id} className={`transition-colors ${rowHighlight}`}>
                      <td className="px-4 py-3 text-gray-500 font-medium">
                        {(page - 1) * limit + index + 1}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-slate-900 whitespace-nowrap">
                        <div>{trackingId}</div>
                        <div className="font-sans text-[11px] text-gray-400 font-normal mt-0.5">
                          {formatCreatedDateTime(item.createdAt || item.orderDate)}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">
                          {item.customer?.name || "Walk-in"}
                        </div>
                        {item.customer?.phone && (
                          <div className="text-xs text-gray-500">
                            {item.customer.phone}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold mb-1 ${
                            (item.workCategory || item.workType) === "Aari Work"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-pink-100 text-pink-800"
                          }`}
                        >
                          {item.workCategory || item.workType || "Aari Work"}
                        </span>
                        <div className="font-mono text-xs font-semibold text-slate-800">
                          Design: {item.designNumber || "—"}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-slate-700 font-medium">
                        {item.width ?? "—"}&quot; × {item.height ?? "—"}&quot;
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600 max-w-xs">
                        <div>
                          <span className="font-medium text-slate-800">
                            Blouse:
                          </span>{" "}
                          {item.blouseColor || "—"}
                        </div>
                        {item.sareeColor && (
                          <div>
                            <span className="font-medium text-slate-800">
                              Saree:
                            </span>{" "}
                            {item.sareeColor}
                          </div>
                        )}
                        {item.threadCombination && (
                          <div className="text-amber-700 font-medium mt-0.5">
                            {item.threadCombination}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">
                          ₹{item.price}
                        </div>
                        <div className="text-xs text-gray-500">
                          Adv: ₹{item.advance || 0}
                        </div>
                        {balance > 0 ? (
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs font-semibold text-red-600">
                              Bal: ₹{balance}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setSettlementModal({ order: item, markDelivered: false })
                              }
                              className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[10px] font-semibold hover:bg-emerald-100"
                            >
                              Collect
                            </button>
                          </div>
                        ) : (
                          <span className="inline-block mt-0.5 px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-semibold">
                            Paid
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-600">
                        <div className="font-medium text-slate-700">
                          {deliveryMeta.dateStr}
                        </div>
                        {deliveryMeta.badgeText && (
                          <span
                            className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${deliveryMeta.badgeClass}`}
                          >
                            {deliveryMeta.badgeText}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={item.status}
                          onChange={(e) =>
                            handleStatusChange(item._id, e.target.value)
                          }
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold border-0 outline-none cursor-pointer ${
                            statusBadge[item.status] ||
                            "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          {item.status !== "Delivered" && (
                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(item._id, "Delivered")
                              }
                              title="Mark Delivered & Settle Payment"
                              className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50"
                            >
                              <FaCheckCircle size={13} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handlePrintInvoice(item)}
                            title="Print Final Bill / Invoice"
                            className="p-2 rounded-lg text-slate-600 hover:bg-gray-100"
                          >
                            <FaPrint size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleWhatsAppShare(item)}
                            title="Send Invoice on WhatsApp"
                            className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50"
                          >
                            <FaWhatsapp size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyInvoice(item)}
                            title="Copy Invoice"
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                          >
                            <FaCopy size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            title="Edit"
                            className="p-2 rounded-lg text-amber-600 hover:bg-amber-50"
                          >
                            <FaEdit size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item._id)}
                            title="Delete"
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          >
                            <FaTrash size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      <Pagination
        page={pagination.page}
        limit={pagination.limit}
        total={pagination.total}
        totalPages={pagination.totalPages}
        onPageChange={setPage}
        onLimitChange={handleLimitChange}
      />
      {/* Delivery & Payment Settlement Modal */}
      <PaymentSettlementModal
        order={settlementModal?.order}
        isEmbroidery={true}
        markDelivered={Boolean(settlementModal?.markDelivered)}
        onConfirm={handleSettlementConfirm}
        onClose={() => setSettlementModal(null)}
      />

      {/* Embroidery Order Created Confirmation & Auto-Dispatch Modal */}
      <OrderCreatedModal
        order={createdOrderModal}
        isEmbroidery={true}
        autoWhatsApp={autoWhatsApp}
        onToggleAutoWhatsApp={handleToggleAutoWhatsApp}
        onWhatsApp={handleWhatsAppShare}
        onPrint={handlePrintInvoice}
        onCopy={handleCopyInvoice}
        onClose={() => setCreatedOrderModal(null)}
      />
    </div>
  );
};

export default AdminEmbroidery;
