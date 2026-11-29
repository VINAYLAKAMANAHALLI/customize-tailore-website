import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { adminApis } from "../../api/apiService";
import { cleanPhone, isValidPhone, exportToCsv } from "../../utils/validators";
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
  FaRulerCombined,
  FaUserPlus,
  FaCalendarDay,
  FaCheckCircle,
} from "react-icons/fa";

const STATUSES = ["Pending", "Cutting", "Stitching", "Ready", "Delivered"];

const statusBadge = {
  Pending: "bg-yellow-100 text-yellow-800",
  Cutting: "bg-orange-100 text-orange-800",
  Stitching: "bg-blue-100 text-blue-800",
  Ready: "bg-purple-100 text-purple-800",
  Delivered: "bg-emerald-100 text-emerald-800",
};

const DRESS_TYPE_PRESETS = [
  "Normal Blouse",
  "Lining Blouse",
  "Padded Blouse",
  "Bridal Blouse",
  "Kurti",
  "Salwar Suit",
  "Lehenga",
  "Saree Fall & Pico",
  "Gown",
  "Alteration",
];

const WORK_TYPE_PRESETS = [
  "Normal Stitching",
  "Aari / Maggam Work",
  "Embroidery",
  "Piping",
  "Fall & Pico",
  "Alteration",
];

const COLOR_SWATCHES = [
  { name: "Maroon", hex: "#6B1D3A" },
  { name: "Red", hex: "#DC2626" },
  { name: "Gold", hex: "#D4AF37" },
  { name: "Green", hex: "#15803D" },
  { name: "Navy Blue", hex: "#1E3A8A" },
  { name: "Rani Pink", hex: "#DB2777" },
  { name: "Ivory", hex: "#F5F0E6" },
  { name: "Black", hex: "#111827" },
  { name: "Purple", hex: "#7E22CE" },
  { name: "Peacock Blue", hex: "#0F766E" },
];

const EMPTY_EMBROIDERY = {
  designNumber: "",
  width: "",
  height: "",
  blouseColor: "",
  sareeColor: "",
  threadCombination: "",
};

const hasAnyEmbroidery = (e = {}) =>
  Boolean(
    e &&
      Object.values(e).some((val) => String(val || "").trim() !== "")
  );

const isEmbroideryWorkType = (workType = "") =>
  /embroidery|aari|maggam/i.test(String(workType || ""));

const MEASUREMENT_FIELDS = [
  { key: "blouseLength", label: "Blouse Length" },
  { key: "chest", label: "Chest" },
  { key: "waist", label: "Waist" },
  { key: "shoulder", label: "Shoulder" },
  { key: "sleeveLength", label: "Sleeve Length" },
  { key: "armhole", label: "Armhole" },
  { key: "frontNeck", label: "Front Neck" },
  { key: "backNeck", label: "Back Neck" },
  { key: "kurtiLength", label: "Kurti Length" },
  { key: "hip", label: "Hip" },
  { key: "salwarLength", label: "Salwar Length" },
];

const EMPTY_MEASUREMENTS = {
  blouseLength: "",
  chest: "",
  waist: "",
  shoulder: "",
  sleeveLength: "",
  armhole: "",
  frontNeck: "",
  backNeck: "",
  kurtiLength: "",
  hip: "",
  salwarLength: "",
  notes: "",
};

const hasAnyMeasurement = (m = {}) =>
  Boolean(
    m &&
      (MEASUREMENT_FIELDS.some(({ key }) => String(m[key] || "").trim() !== "") ||
        String(m.notes || "").trim() !== "")
  );

const normalizeMeasurements = (m = {}) => {
  const result = { ...EMPTY_MEASUREMENTS };
  for (const key of Object.keys(EMPTY_MEASUREMENTS)) {
    result[key] = m?.[key] ?? "";
  }
  return result;
};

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

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [workCategoryFilter, setWorkCategoryFilter] = useState("all"); // all | normal | embroidery
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [dueSoonOnly, setDueSoonOnly] = useState(false);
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
  const [showSnapshotEditor, setShowSnapshotEditor] = useState(false);
  const [createdOrderModal, setCreatedOrderModal] = useState(null);
  const [settlementModal, setSettlementModal] = useState(null);
  const [autoWhatsApp, setAutoWhatsApp] = useState(
    () => localStorage.getItem("omkar_auto_wa_create") === "true"
  );

  const handleToggleAutoWhatsApp = (checked) => {
    setAutoWhatsApp(checked);
    localStorage.setItem("omkar_auto_wa_create", String(checked));
  };

  // Quick Add Customer inline modal state
  const [showQuickCustomerModal, setShowQuickCustomerModal] = useState(false);
  const [savingQuickCustomer, setSavingQuickCustomer] = useState(false);
  const [quickCustomer, setQuickCustomer] = useState({
    name: "",
    phone: "",
    gender: "Female",
    address: "",
  });

  const [form, setForm] = useState({
    customer: "",
    dressType: "",
    workType: "",
    price: "",
    advance: "0",
    status: "Pending",
    deliveryDate: "",
    notes: "",
    isUrgent: false,
    lining: false,
    piping: false,
    padded: false,
    embroideryDetails: { ...EMPTY_EMBROIDERY },
    measurementsSnapshot: null,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchCustomers = useCallback(async () => {
    try {
      const res = await adminApis.getAllCustomers();
      const payload = res.data;
      setCustomers(Array.isArray(payload) ? payload : payload?.data || []);
    } catch (error) {
      toast.error("Failed to load customers");
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApis.getAllOrders({
        page,
        limit,
        status: statusFilter !== "All" ? statusFilter : undefined,
        workCategory: workCategoryFilter !== "all" ? workCategoryFilter : undefined,
        search: debouncedSearch || undefined,
        dueSoon: dueSoonOnly ? "true" : undefined,
      });
      const payload = res.data;

      if (Array.isArray(payload)) {
        setOrders(payload);
        setPagination({
          total: payload.length,
          page: 1,
          limit: payload.length || limit,
          totalPages: 1,
        });
      } else {
        const list = Array.isArray(payload?.data) ? payload.data : [];
        const meta = payload?.pagination || {};
        setOrders(list);
        setPagination({
          total: meta.total ?? list.length,
          page: meta.page ?? page,
          limit: meta.limit ?? limit,
          totalPages: meta.totalPages ?? 1,
        });
      }
    } catch (error) {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, workCategoryFilter, debouncedSearch, dueSoonOnly]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const resetForm = useCallback(() => {
    setForm({
      customer: "",
      dressType: "",
      workType: "",
      price: "",
      advance: "0",
      status: "Pending",
      deliveryDate: "",
      notes: "",
      isUrgent: false,
      lining: false,
      piping: false,
      padded: false,
      embroideryDetails: { ...EMPTY_EMBROIDERY },
      measurementsSnapshot: null,
    });
    setEditingId(null);
    setShowForm(false);
    setShowSnapshotEditor(false);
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

  const selectedCustomer = useMemo(
    () => customers.find((c) => c._id === form.customer) || null,
    [customers, form.customer]
  );

  const handleCopySavedMeasurements = () => {
    if (!selectedCustomer) return;
    setForm((prev) => ({
      ...prev,
      measurementsSnapshot: normalizeMeasurements(selectedCustomer.measurements),
    }));
    setShowSnapshotEditor(true);
    toast.success("Saved measurements copied into order");
  };

  const handleQuickAddCustomer = async (e) => {
    e.preventDefault();
    const trimmedName = quickCustomer.name.trim();
    if (trimmedName.length < 2) {
      toast.error("Customer name must be at least 2 characters");
      return;
    }
    if (!isValidPhone(quickCustomer.phone)) {
      toast.error("Enter a valid 10-digit Indian mobile number");
      return;
    }

    try {
      setSavingQuickCustomer(true);
      const res = await adminApis.addCustomer({
        name: trimmedName,
        phone: cleanPhone(quickCustomer.phone),
        gender: quickCustomer.gender,
        address: quickCustomer.address.trim(),
      });
      const created = res.data.customer;
      setCustomers((prev) => [created, ...prev]);
      setForm((prev) => ({ ...prev, customer: created._id }));
      setQuickCustomer({ name: "", phone: "", gender: "Female", address: "" });
      setShowQuickCustomerModal(false);
      toast.success(`Added ${created.name}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add customer");
    } finally {
      setSavingQuickCustomer(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.dressType.trim()) {
      toast.error("Dress type is required");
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
      ...form,
      dressType: form.dressType.trim(),
      price: priceNum,
      advance: advanceNum,
    };
    if (!payload.customer) delete payload.customer;
    if (!payload.deliveryDate) delete payload.deliveryDate;
    if (!hasAnyEmbroidery(payload.embroideryDetails)) {
      delete payload.embroideryDetails;
    }
    if (!hasAnyMeasurement(payload.measurementsSnapshot)) {
      delete payload.measurementsSnapshot;
    }

    try {
      if (editingId) {
        await adminApis.updateOrder(editingId, payload);
        toast.success("Order updated");
        fetchOrders();
      } else {
        const res = await adminApis.createOrder(payload);
        toast.success("Order created");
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
          fetchOrders();
        }
      }
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save order");
    }
  };

  const handleStatusChange = async (id, status) => {
    const targetOrder = orders.find((o) => o._id === id);
    if (status === "Delivered" && targetOrder) {
      const currentBalance =
        targetOrder.balance ??
        (Number(targetOrder.price) || 0) - (Number(targetOrder.advance) || 0);
      if (currentBalance > 0) {
        setSettlementModal({ order: targetOrder, markDelivered: true });
        return;
      }
    }

    try {
      await adminApis.updateOrderStatus(id, status);
      setOrders((prev) =>
        prev.map((o) => (o._id === id ? { ...o, status } : o))
      );
      if (status === "Ready" && targetOrder) {
        const updatedOrder = { ...targetOrder, status: "Ready" };
        toast(
          (t) => (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">
                Marked Ready! Notify {updatedOrder.customer?.name || "customer"}?
              </span>
              <button
                type="button"
                onClick={() => {
                  toast.dismiss(t.id);
                  handleWhatsAppShare(updatedOrder);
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
    } catch (error) {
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

      const res = await adminApis.updateOrder(order._id, payload);
      const updated = res.data?.order || {
        ...order,
        advance: newAdvance,
        balance: (Number(order.price) || 0) - newAdvance,
        status: newStatus,
        ...(payload.notes ? { notes: payload.notes } : {}),
      };
      const mergedOrder = { ...order, ...updated, customer: order.customer };

      setOrders((prev) =>
        prev.map((o) => (o._id === order._id ? mergedOrder : o))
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
                  handleWhatsAppShare(mergedOrder);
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

  const handleEdit = (order) => {
    const hasSnapshot = hasAnyMeasurement(order.measurementsSnapshot);
    setForm({
      customer: order.customer?._id || "",
      dressType: order.dressType || "",
      workType: order.workType || "",
      price: order.price ?? "",
      advance: order.advance ?? "0",
      status: order.status || "Pending",
      deliveryDate: order.deliveryDate ? order.deliveryDate.slice(0, 10) : "",
      notes: order.notes || "",
      isUrgent: Boolean(order.isUrgent),
      lining: Boolean(order.lining),
      piping: Boolean(order.piping),
      padded: Boolean(order.padded),
      embroideryDetails: {
        ...EMPTY_EMBROIDERY,
        ...(order.embroideryDetails || {}),
      },
      measurementsSnapshot: hasSnapshot
        ? normalizeMeasurements(order.measurementsSnapshot)
        : null,
    });
    setEditingId(order._id);
    setShowForm(true);
    setShowSnapshotEditor(hasSnapshot);
  };

  const handleDelete = useCallback(
    async (id) => {
      if (!window.confirm("Delete this order?")) return;
      try {
        await adminApis.deleteOrder(id);
        toast.success("Order deleted");
        if (orders.length === 1 && page > 1) {
          setPage((p) => Math.max(1, p - 1));
        } else {
          fetchOrders();
        }
      } catch (error) {
        toast.error("Failed to delete order");
      }
    },
    [orders.length, page, fetchOrders]
  );

  const buildTrackingMessage = (order) => {
    const balance = order.balance ?? order.price - (order.advance || 0);
    const delivery = order.deliveryDate
      ? new Date(order.deliveryDate).toLocaleDateString("en-IN")
      : "To be confirmed";
    const trackUrl = `${window.location.origin}/track-order?id=${encodeURIComponent(
      order.orderId || ""
    )}`;
    const price = Number(order.price) || 0;
    const advance = Number(order.advance) || 0;
    const emb = order.embroideryDetails;
    const embLines = hasAnyEmbroidery(emb)
      ? [
          emb.designNumber ? `Design No: ${emb.designNumber}` : null,
          emb.width || emb.height ? `Size: ${emb.width || "-"} x ${emb.height || "-"} in` : null,
          emb.blouseColor ? `Blouse Color: ${emb.blouseColor}` : null,
          emb.sareeColor ? `Saree Color: ${emb.sareeColor}` : null,
          emb.threadCombination ? `Thread: ${emb.threadCombination}` : null,
        ].filter(Boolean)
      : [];

    return [
      `*Omkar Ladies Tailors — Order Bill*`,
      `Hello ${order.customer?.name || "Customer"},`,
      `Order ID: ${order.orderId}`,
      `Dress: ${order.dressType}${order.workType ? ` (${order.workType})` : ""}`,
      ...embLines,
      `Status: ${order.status}`,
      `Delivery Date: ${delivery}`,
      `--- Bill Summary ---`,
      `Total: ₹${price}`,
      `Advance Paid: ₹${advance}`,
      `Balance Due: ₹${balance}`,
      `Track your order live: ${trackUrl}`,
    ].join("\n");
  };

  const handleCopyTracking = async (order) => {
    const msg = buildTrackingMessage(order);
    try {
      await navigator.clipboard.writeText(msg);
      toast.success("Tracking message copied!");
    } catch (error) {
      toast.error("Failed to copy tracking message");
    }
  };

  const handleWhatsAppShare = (order) => {
    const msg = buildTrackingMessage(order);
    const rawPhone = order.customer?.phone || "";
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

  const handlePrintSlip = (order) => {
    const printWin = window.open("", "_blank", "width=480,height=720");
    if (!printWin) {
      toast.error("Please allow popups to print order slip");
      return;
    }

    const balance = order.balance ?? order.price - (order.advance || 0);
    const delivery = order.deliveryDate
      ? new Date(order.deliveryDate).toLocaleDateString("en-IN")
      : "To be confirmed";
    const options = [
      order.lining ? "Lining" : null,
      order.piping ? "Piping" : null,
      order.padded ? "Padded" : null,
    ]
      .filter(Boolean)
      .join(", ");

    const snapshot = order.measurementsSnapshot;
    const measurementRows = hasAnyMeasurement(snapshot)
      ? MEASUREMENT_FIELDS.filter(
          ({ key }) => String(snapshot[key] || "").trim() !== ""
        )
          .map(
            ({ key, label }) =>
              `<tr><td>${escapeHtml(label)}</td><td><strong>${escapeHtml(
                snapshot[key]
              )}"</strong></td></tr>`
          )
          .join("")
      : "";

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Order Slip - ${escapeHtml(order.orderId)}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #111827; padding: 20px; max-width: 420px; margin: 0 auto; }
    .header { text-align: center; border-bottom: 2px dashed #d97706; padding-bottom: 10px; margin-bottom: 14px; }
    .header h1 { margin: 0; font-size: 20px; color: #0f172a; }
    .header p { margin: 4px 0 0; font-size: 12px; color: #6b7280; }
    .urgent { display: inline-block; background: #fee2e2; color: #b91c1c; font-weight: bold; font-size: 11px; padding: 2px 8px; border-radius: 999px; margin-top: 6px; }
    .section { margin-bottom: 14px; font-size: 13px; }
    .row { display: flex; justify-content: space-between; padding: 3px 0; }
    .label { color: #6b7280; }
    table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 12px; }
    td { border: 1px solid #e5e7eb; padding: 4px 8px; }
    .totals { border-top: 2px dashed #d1d5db; padding-top: 10px; margin-top: 12px; font-size: 14px; }
    .balance { font-size: 16px; font-weight: bold; color: #b91c1c; }
    .footer { text-align: center; margin-top: 18px; font-size: 11px; color: #6b7280; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <h1>Omkar Ladies Tailoring</h1>
    <p>Custom Tailoring Order Slip</p>
    ${order.isUrgent ? '<div class="urgent">URGENT ORDER</div>' : ""}
  </div>

  <div class="section">
    <div class="row"><span class="label">Order ID:</span><strong>${escapeHtml(order.orderId)}</strong></div>
    <div class="row"><span class="label">Customer:</span><strong>${escapeHtml(order.customer?.name || "Walk-in")}</strong></div>
    ${order.customer?.phone ? `<div class="row"><span class="label">Phone:</span><span>${escapeHtml(order.customer.phone)}</span></div>` : ""}
    <div class="row"><span class="label">Status:</span><span>${escapeHtml(order.status)}</span></div>
    <div class="row"><span class="label">Delivery Date:</span><strong>${escapeHtml(delivery)}</strong></div>
  </div>

  <div class="section">
    <div class="row"><span class="label">Dress Type:</span><strong>${escapeHtml(order.dressType)}</strong></div>
    <div class="row"><span class="label">Work Type:</span><span>${escapeHtml(order.workType || "Standard")}</span></div>
    ${options ? `<div class="row"><span class="label">Options:</span><span>${escapeHtml(options)}</span></div>` : ""}
    ${order.embroideryDetails?.designNumber ? `<div class="row"><span class="label">Design No:</span><strong>${escapeHtml(order.embroideryDetails.designNumber)}</strong></div>` : ""}
    ${order.embroideryDetails?.width || order.embroideryDetails?.height ? `<div class="row"><span class="label">Design Size:</span><span>${escapeHtml(order.embroideryDetails.width || "-")} × ${escapeHtml(order.embroideryDetails.height || "-")} in</span></div>` : ""}
    ${order.embroideryDetails?.blouseColor ? `<div class="row"><span class="label">Blouse Color:</span><span>${escapeHtml(order.embroideryDetails.blouseColor)}</span></div>` : ""}
    ${order.embroideryDetails?.sareeColor ? `<div class="row"><span class="label">Saree Color:</span><span>${escapeHtml(order.embroideryDetails.sareeColor)}</span></div>` : ""}
    ${order.embroideryDetails?.threadCombination ? `<div class="row"><span class="label">Thread Match:</span><span>${escapeHtml(order.embroideryDetails.threadCombination)}</span></div>` : ""}
    ${order.notes ? `<div class="row"><span class="label">Notes:</span><span>${escapeHtml(order.notes)}</span></div>` : ""}
  </div>

  ${
    measurementRows || snapshot?.notes
      ? `<div class="section">
          <strong>Measurements Snapshot</strong>
          ${measurementRows ? `<table>${measurementRows}</table>` : ""}
          ${snapshot?.notes ? `<p style="margin:6px 0 0;font-size:12px;">Notes: ${escapeHtml(snapshot.notes)}</p>` : ""}
        </div>`
      : ""
  }

  <div class="totals">
    <div class="row"><span class="label">Total Price:</span><strong>₹${escapeHtml(order.price)}</strong></div>
    <div class="row"><span class="label">Advance Paid:</span><span>₹${escapeHtml(order.advance || 0)}</span></div>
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

  const visibleOrders = useMemo(() => {
    if (workCategoryFilter === "all") return orders;
    return orders.filter((o) => {
      const isEmb =
        isEmbroideryWorkType(o.workType) ||
        hasAnyEmbroidery(o.embroideryDetails);
      return workCategoryFilter === "embroidery" ? isEmb : !isEmb;
    });
  }, [orders, workCategoryFilter]);

  const handleExportCsv = useCallback(() => {
    if (orders.length === 0) {
      toast.error("No orders to export");
      return;
    }

    const headers = [
      { key: "orderId", label: "Order ID" },
      { key: "customerName", label: "Customer Name" },
      { key: "customerPhone", label: "Customer Phone" },
      { key: "dressType", label: "Dress Type" },
      { key: "workType", label: "Work Type" },
      { key: "options", label: "Options" },
      { key: "urgent", label: "Urgent" },
      { key: "price", label: "Price" },
      { key: "advance", label: "Advance" },
      { key: "balance", label: "Balance" },
      { key: "deliveryDate", label: "Delivery Date" },
      { key: "status", label: "Status" },
      { key: "notes", label: "Notes" },
    ];

    const rows = orders.map((o) => ({
      orderId: o.orderId || "",
      customerName: o.customer?.name || "Walk-in",
      customerPhone: o.customer?.phone || "",
      dressType: o.dressType || "",
      workType: o.workType || "Standard",
      options: [
        o.lining ? "Lining" : null,
        o.piping ? "Piping" : null,
        o.padded ? "Padded" : null,
      ]
        .filter(Boolean)
        .join(", "),
      urgent: o.isUrgent ? "Yes" : "No",
      price: o.price ?? 0,
      advance: o.advance ?? 0,
      balance: o.balance ?? o.price - (o.advance || 0),
      deliveryDate: o.deliveryDate ? toLocalYmd(o.deliveryDate) : "",
      status: o.status || "",
      notes: o.notes || "",
    }));

    exportToCsv(`orders-${todayYmd}.csv`, rows, headers);
    toast.success(`Exported ${rows.length} order(s)`);
  }, [orders, todayYmd]);

  const handleLimitChange = useCallback((newLimit) => {
    setLimit(newLimit);
    setPage(1);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Orders</h2>
          <p className="text-sm text-gray-500">
            Track ladies tailoring orders, payments, delivery dates, and share tracking updates.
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
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-500 text-slate-900 font-semibold rounded-lg hover:bg-amber-400 transition-all"
          >
            <FaPlus /> New Order
          </button>
        </div>
      </div>

      {/* Create/Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-xl shadow-sm border border-amber-200 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">
              {editingId ? "Edit Order" : "Create New Order"}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="text-gray-400 hover:text-gray-600"
            >
              <FaTimes />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex gap-2">
              <select
                value={form.customer}
                onChange={(e) => setForm({ ...form, customer: e.target.value })}
                className="flex-1 min-w-0 px-3 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
              >
                <option value="">-- Select Customer --</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowQuickCustomerModal(true)}
                className="px-3 py-2.5 bg-amber-50 text-amber-800 border border-amber-300 rounded-lg hover:bg-amber-100 text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1"
                title="Quick Add Customer"
              >
                <FaUserPlus /> + Quick Add
              </button>
            </div>

            <div>
              <input
                type="text"
                list="dressTypeSuggestions"
                placeholder="Dress Type * (e.g. Bridal Blouse)"
                value={form.dressType}
                onChange={(e) => setForm({ ...form, dressType: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
              />
              <datalist id="dressTypeSuggestions">
                {DRESS_TYPE_PRESETS.map((preset) => (
                  <option key={preset} value={preset} />
                ))}
              </datalist>
            </div>

            <div>
              <select
                value={
                  WORK_TYPE_PRESETS.includes(form.workType)
                    ? form.workType
                    : form.workType !== ""
                    ? "Custom"
                    : ""
                }
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    workType: val,
                  }));
                }}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none bg-white"
              >
                <option value="">-- Select Work Type --</option>
                {WORK_TYPE_PRESETS.map((preset) => (
                  <option key={preset} value={preset}>
                    {preset}
                  </option>
                ))}
                <option value="Custom">Other / Custom</option>
              </select>
              {form.workType !== "" &&
                !WORK_TYPE_PRESETS.includes(form.workType) && (
                  <input
                    type="text"
                    placeholder="Enter custom work type..."
                    value={form.workType === "Custom" ? "" : form.workType}
                    onChange={(e) =>
                      setForm({ ...form, workType: e.target.value || "Custom" })
                    }
                    className="mt-2 w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none text-sm"
                  />
                )}
            </div>

            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <div>
              <input
                type="number"
                min="1"
                placeholder="Total Price (₹) *"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className={`w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-amber-400 outline-none ${
                  form.price !== "" && !isPriceValid
                    ? "border-red-400 bg-red-50/40"
                    : "border-gray-300"
                }`}
              />
              {form.price !== "" && !isPriceValid && (
                <p className="text-xs text-red-600 mt-1">
                  Price must be greater than 0
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Advance Paid (₹)
              </label>
              <input
                type="number"
                min="0"
                placeholder="Advance Paid (₹)"
                value={form.advance}
                onChange={(e) => setForm({ ...form, advance: e.target.value })}
                className={`w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-amber-400 outline-none ${
                  !isAdvanceValid || isAdvanceOverPrice
                    ? "border-red-400 bg-red-50/40"
                    : "border-gray-300"
                }`}
              />
              {!isAdvanceValid && (
                <p className="text-xs text-red-600 mt-1">
                  Advance cannot be negative
                </p>
              )}
              {isAdvanceOverPrice && (
                <p className="text-xs text-red-600 mt-1">
                  Advance cannot exceed total price
                </p>
              )}
              {isPriceValid && isAdvanceValid && !isAdvanceOverPrice && (
                <p className="text-xs text-slate-600 mt-1">
                  Balance Due:{" "}
                  <strong className={liveBalance > 0 ? "text-red-600" : "text-emerald-700"}>
                    ₹{liveBalance.toLocaleString("en-IN")}
                  </strong>
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Delivery Date
              </label>
              <input
                type="date"
                value={form.deliveryDate}
                onChange={(e) =>
                  setForm({ ...form, deliveryDate: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
              />
              {form.deliveryDate && (
                <p className="text-xs text-slate-500 mt-1">
                  {getDeliveryMeta(form.deliveryDate, form.status).badgeText}
                </p>
              )}
            </div>

            <input
              type="text"
              placeholder="Notes / Fitting Instructions"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />
          </div>

          {/* Embroidery / Aari Design & Thread Matching (auto-shown for Embroidery/Aari Work) */}
          {(isEmbroideryWorkType(form.workType) ||
            hasAnyEmbroidery(form.embroideryDetails)) && (
            <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/40 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">
                    Embroidery / Aari Design & Thread Combination
                  </h4>
                  <p className="text-xs text-gray-500">
                    Enter design number (alphabets + numbers), dimensions, and blouse/saree colors for thread matching.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const b = form.embroideryDetails?.blouseColor?.trim();
                    const s = form.embroideryDetails?.sareeColor?.trim();
                    const parts = ["Gold Zari"];
                    if (b) parts.push(b);
                    if (s && s.toLowerCase() !== b?.toLowerCase()) parts.push(s);
                    setForm((prev) => ({
                      ...prev,
                      embroideryDetails: {
                        ...prev.embroideryDetails,
                        threadCombination: `${parts.join(" + ")} Silk Resham`,
                      },
                    }));
                  }}
                  className="px-3 py-1.5 bg-purple-600 text-white rounded-lg text-xs font-semibold hover:bg-purple-700"
                >
                  Suggest Matching Thread
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Design No. (e.g. A-104, EMB-22B)"
                  value={form.embroideryDetails?.designNumber || ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      embroideryDetails: {
                        ...prev.embroideryDetails,
                        designNumber: e.target.value,
                      },
                    }))
                  }
                  className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-purple-400 outline-none"
                />
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="100"
                  placeholder="Width (inches)"
                  value={form.embroideryDetails?.width || ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      embroideryDetails: {
                        ...prev.embroideryDetails,
                        width: e.target.value,
                      },
                    }))
                  }
                  className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-purple-400 outline-none"
                />
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="100"
                  placeholder="Height (inches)"
                  value={form.embroideryDetails?.height || ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      embroideryDetails: {
                        ...prev.embroideryDetails,
                        height: e.target.value,
                      },
                    }))
                  }
                  className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-purple-400 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <input
                    type="text"
                    placeholder="Blouse Color (e.g. Maroon)"
                    value={form.embroideryDetails?.blouseColor || ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        embroideryDetails: {
                          ...prev.embroideryDetails,
                          blouseColor: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-purple-400 outline-none"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {COLOR_SWATCHES.map((swatch) => (
                      <button
                        key={`blouse-${swatch.name}`}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            embroideryDetails: {
                              ...prev.embroideryDetails,
                              blouseColor: swatch.name,
                            },
                          }))
                        }
                        title={swatch.name}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] border ${
                          form.embroideryDetails?.blouseColor === swatch.name
                            ? "border-purple-600 bg-purple-100 font-semibold"
                            : "border-gray-200 bg-white"
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-gray-300"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        {swatch.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <input
                    type="text"
                    placeholder="Saree Color (e.g. Gold)"
                    value={form.embroideryDetails?.sareeColor || ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        embroideryDetails: {
                          ...prev.embroideryDetails,
                          sareeColor: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-purple-400 outline-none"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {COLOR_SWATCHES.map((swatch) => (
                      <button
                        key={`saree-${swatch.name}`}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            embroideryDetails: {
                              ...prev.embroideryDetails,
                              sareeColor: swatch.name,
                            },
                          }))
                        }
                        title={swatch.name}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] border ${
                          form.embroideryDetails?.sareeColor === swatch.name
                            ? "border-purple-600 bg-purple-100 font-semibold"
                            : "border-gray-200 bg-white"
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-gray-300"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        {swatch.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <input
                type="text"
                placeholder="Matching Thread Combination (e.g. Gold Zari + Maroon + Green Resham)"
                value={form.embroideryDetails?.threadCombination || ""}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    embroideryDetails: {
                      ...prev.embroideryDetails,
                      threadCombination: e.target.value,
                    },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-purple-400 outline-none"
              />
            </div>
          )}

          {/* Live Balance Due Preview */}
          <div
            className={`px-4 py-2.5 rounded-lg border flex flex-wrap items-center justify-between gap-2 text-sm ${
              isAdvanceOverPrice
                ? "bg-red-50 border-red-300 text-red-700"
                : "bg-slate-50 border-gray-200 text-slate-700"
            }`}
          >
            <span>
              Live Balance Due Preview:{" "}
              <strong className="text-base">
                ₹{Number.isNaN(liveBalance) ? 0 : liveBalance}
              </strong>
            </span>
            {isAdvanceOverPrice && (
              <span className="text-xs font-semibold">
                Error: Advance (₹{advanceNum}) is greater than Price (₹{priceNum})
              </span>
            )}
          </div>

          {/* Saved Measurements Preview & Order Snapshot */}
          {selectedCustomer && (
            <div className="p-4 rounded-lg border border-amber-200 bg-amber-50/50 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <FaRulerCombined className="text-amber-600" />
                  Saved Measurements — {selectedCustomer.name}
                </div>
                <div className="flex flex-wrap gap-2">
                  {hasAnyMeasurement(selectedCustomer.measurements) && (
                    <button
                      type="button"
                      onClick={handleCopySavedMeasurements}
                      className="px-3 py-1 bg-amber-500 text-slate-900 rounded-md text-xs font-semibold hover:bg-amber-400"
                    >
                      Copy to Order Snapshot
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (!form.measurementsSnapshot) {
                        setForm((prev) => ({
                          ...prev,
                          measurementsSnapshot: normalizeMeasurements(
                            selectedCustomer.measurements
                          ),
                        }));
                      }
                      setShowSnapshotEditor((prev) => !prev);
                    }}
                    className="px-3 py-1 bg-white border border-gray-300 text-slate-700 rounded-md text-xs font-medium hover:bg-gray-50"
                  >
                    {showSnapshotEditor ? "Hide Snapshot Editor" : "Edit Order Snapshot"}
                  </button>
                </div>
              </div>

              {hasAnyMeasurement(selectedCustomer.measurements) ? (
                <div className="flex flex-wrap gap-2 text-xs">
                  {MEASUREMENT_FIELDS.filter(
                    ({ key }) =>
                      String(
                        selectedCustomer.measurements?.[key] || ""
                      ).trim() !== ""
                  ).map(({ key, label }) => (
                    <span
                      key={key}
                      className="px-2 py-1 bg-white border border-amber-200 rounded text-slate-700"
                    >
                      <span className="text-gray-500">{label}:</span>{" "}
                      <strong>{selectedCustomer.measurements[key]}&quot;</strong>
                    </span>
                  ))}
                  {selectedCustomer.measurements?.notes && (
                    <span className="px-2 py-1 bg-white border border-amber-200 rounded text-slate-700">
                      <span className="text-gray-500">Notes:</span>{" "}
                      {selectedCustomer.measurements.notes}
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-xs text-gray-500">
                  No saved measurements for this customer yet. You can still enter an order snapshot below.
                </p>
              )}

              {showSnapshotEditor && form.measurementsSnapshot && (
                <div className="pt-3 border-t border-amber-200 space-y-3">
                  <div className="text-xs font-semibold text-slate-700">
                    Order Measurements Snapshot (editable for this order)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                    {MEASUREMENT_FIELDS.map(({ key, label }) => (
                      <div key={key}>
                        <label className="block text-[11px] text-gray-600 mb-0.5">
                          {label}
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={form.measurementsSnapshot[key] ?? ""}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              measurementsSnapshot: {
                                ...prev.measurementsSnapshot,
                                [key]: e.target.value,
                              },
                            }))
                          }
                          className="w-full px-2 py-1 text-xs bg-white rounded border border-gray-300 focus:ring-1 focus:ring-amber-400 outline-none"
                        />
                      </div>
                    ))}
                  </div>
                  <input
                    type="text"
                    placeholder="Snapshot measurement notes..."
                    value={form.measurementsSnapshot.notes ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        measurementsSnapshot: {
                          ...prev.measurementsSnapshot,
                          notes: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-3 py-1.5 text-xs bg-white rounded border border-gray-300 focus:ring-1 focus:ring-amber-400 outline-none"
                  />
                </div>
              )}
            </div>
          )}

          {/* Stitching Options Checkboxes */}
          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-red-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isUrgent}
                onChange={(e) => setForm({ ...form, isUrgent: e.target.checked })}
                className="w-4 h-4 accent-red-600 rounded"
              />
              Urgent Order
            </label>

            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.lining}
                onChange={(e) => setForm({ ...form, lining: e.target.checked })}
                className="w-4 h-4 accent-amber-500 rounded"
              />
              Lining
            </label>

            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.piping}
                onChange={(e) => setForm({ ...form, piping: e.target.checked })}
                className="w-4 h-4 accent-amber-500 rounded"
              />
              Piping
            </label>

            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.padded}
                onChange={(e) => setForm({ ...form, padded: e.target.checked })}
                className="w-4 h-4 accent-amber-500 rounded"
              />
              Padded
            </label>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="px-6 py-2 bg-amber-500 text-slate-900 font-semibold rounded-lg hover:bg-amber-400"
            >
              {editingId ? "Update Order" : "Create Order"}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Work Category Tabs (Normal Stitching vs Embroidery & Aari) */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "all", label: "All Orders" },
          { key: "normal", label: "Normal Stitching (Blouses & Outfits)" },
          { key: "embroidery", label: "Embroidery & Aari Work" },
        ].map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => {
              setWorkCategoryFilter(cat.key);
              setPage(1);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              workCategoryFilter === cat.key
                ? cat.key === "embroidery"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "bg-slate-900 text-white shadow-sm"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {["All", ...STATUSES].map((status) => (
            <button
              key={status}
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                statusFilter === status
                  ? "bg-amber-500 text-slate-900"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              {status}
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              setDueSoonOnly((prev) => !prev);
              setPage(1);
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
              dueSoonOnly
                ? "bg-red-500 text-white border-red-500"
                : "bg-white text-red-700 border-red-200 hover:bg-red-50"
            }`}
          >
            <FaCalendarDay /> Due Today / Tomorrow
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search ID, name, phone, dress..."
            className="w-full pl-10 pr-4 py-2 bg-white rounded-lg border border-gray-200 focus:ring-2 focus:ring-amber-400 outline-none text-sm"
          />
        </div>
      </div>

      {/* Orders Table */}
      {loading ? (
        <SkeletonLoader type="table" rows={6} />
      ) : visibleOrders.length === 0 ? (
        <div className="bg-white p-12 rounded-xl text-center text-gray-500 border border-gray-100">
          No orders found.
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase">
                  <th className="py-3 px-4">Sl. No.</th>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Dress / Work</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Balance</th>
                  <th className="py-3 px-4">Delivery</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {visibleOrders.map((order, index) => {
                  const slNo = (page - 1) * limit + index + 1;
                  const balance =
                    order.balance ??
                    (Number(order.price) || 0) - (Number(order.advance) || 0);
                  const deliveryMeta = getDeliveryMeta(
                    order.deliveryDate,
                    order.status
                  );
                  const rowHighlight = getRowHighlightClass(
                    order.status,
                    balance,
                    deliveryMeta
                  );
                  return (
                    <tr key={order._id} className={`transition-colors ${rowHighlight}`}>
                      <td className="py-3 px-4 text-gray-500 font-medium">
                        {slNo}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-amber-600 font-semibold">
                        <div>{order.orderId}</div>
                        <div className="font-sans text-[11px] text-gray-400 font-normal mt-0.5">
                          {formatCreatedDateTime(order.createdAt || order.orderDate)}
                        </div>
                        {order.isUrgent && (
                          <span className="inline-block mt-1 px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-[10px] font-bold uppercase">
                            Urgent
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">
                          {order.customer?.name || "Walk-in"}
                        </div>
                        <div className="text-xs text-gray-400">
                          {order.customer?.phone || ""}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-medium text-slate-800">
                            {order.dressType}
                          </span>
                          {isEmbroideryWorkType(order.workType) ||
                          hasAnyEmbroidery(order.embroideryDetails) ? (
                            <span className="px-1.5 py-0.5 bg-purple-100 text-purple-800 rounded text-[10px] font-semibold">
                              Embroidery / Aari
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] font-medium">
                              Normal Stitching
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-400">
                          {order.workType || "Standard"}
                        </div>
                        {hasAnyEmbroidery(order.embroideryDetails) && (
                          <div className="text-[11px] text-purple-700 bg-purple-50 border border-purple-200 rounded px-2 py-1 mt-1 space-y-0.5">
                            {order.embroideryDetails.designNumber && (
                              <div>
                                <strong>Design:</strong> {order.embroideryDetails.designNumber}
                                {(order.embroideryDetails.width || order.embroideryDetails.height) &&
                                  ` (${order.embroideryDetails.width || "-"}×${order.embroideryDetails.height || "-"}")`}
                              </div>
                            )}
                            {(order.embroideryDetails.blouseColor || order.embroideryDetails.sareeColor) && (
                              <div>
                                Blouse: {order.embroideryDetails.blouseColor || "—"} · Saree:{" "}
                                {order.embroideryDetails.sareeColor || "—"}
                              </div>
                            )}
                            {order.embroideryDetails.threadCombination && (
                              <div>Thread: {order.embroideryDetails.threadCombination}</div>
                            )}
                          </div>
                        )}
                        {(order.lining || order.piping || order.padded) && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {order.lining && (
                              <span className="px-1.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded text-[10px] font-medium">
                                Lining
                              </span>
                            )}
                            {order.piping && (
                              <span className="px-1.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded text-[10px] font-medium">
                                Piping
                              </span>
                            )}
                            {order.padded && (
                              <span className="px-1.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded text-[10px] font-medium">
                                Padded
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-800">
                        ₹{order.price}
                        <div className="text-xs text-gray-400">
                          Adv: ₹{order.advance || 0}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {balance > 0 ? (
                          <div className="space-y-1">
                            <div className="font-semibold text-red-600">
                              ₹{balance}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setSettlementModal({ order, markDelivered: false })
                              }
                              className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[11px] font-semibold hover:bg-emerald-100"
                            >
                              Collect
                            </button>
                          </div>
                        ) : (
                          <span className="inline-block px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">
                            Paid
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-600 whitespace-nowrap">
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
                      <td className="py-3 px-4">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(order._id, e.target.value)
                          }
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold outline-none cursor-pointer ${
                            statusBadge[order.status] || "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-2.5">
                        {order.status !== "Delivered" && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(order._id, "Delivered")}
                            className="text-emerald-600 hover:text-emerald-800"
                            title="Mark Delivered & Settle Payment"
                          >
                            <FaCheckCircle className="inline" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handlePrintSlip(order)}
                          className="text-amber-600 hover:text-amber-800"
                          title="Print Slip"
                        >
                          <FaPrint className="inline" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyTracking(order)}
                          className="text-slate-600 hover:text-slate-900"
                          title="Copy Tracking Message"
                        >
                          <FaCopy className="inline" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleWhatsAppShare(order)}
                          className="text-emerald-600 hover:text-emerald-800"
                          title="Share via WhatsApp"
                        >
                          <FaWhatsapp className="inline text-base" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEdit(order)}
                          className="text-blue-600 hover:text-blue-800"
                          title="Edit"
                        >
                          <FaEdit className="inline" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(order._id)}
                          className="text-red-600 hover:text-red-800"
                          title="Delete"
                        >
                          <FaTrash className="inline" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            limit={limit}
            total={pagination.total}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
            onLimitChange={handleLimitChange}
          />
        </>
      )}

      {/* Quick Add Customer Modal */}
      {showQuickCustomerModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <FaUserPlus className="text-amber-500" /> Quick Add Customer
              </h3>
              <button
                type="button"
                onClick={() => setShowQuickCustomerModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <FaTimes />
              </button>
            </div>
            <form onSubmit={handleQuickAddCustomer} className="p-4 space-y-3">
              <input
                type="text"
                placeholder="Full Name *"
                value={quickCustomer.name}
                onChange={(e) =>
                  setQuickCustomer({ ...quickCustomer, name: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none text-sm"
              />
              <input
                type="tel"
                placeholder="10-digit Mobile Number *"
                value={quickCustomer.phone}
                onChange={(e) =>
                  setQuickCustomer({ ...quickCustomer, phone: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none text-sm"
              />
              <select
                value={quickCustomer.gender}
                onChange={(e) =>
                  setQuickCustomer({ ...quickCustomer, gender: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none text-sm"
              >
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              <input
                type="text"
                placeholder="Address (optional)"
                value={quickCustomer.address}
                onChange={(e) =>
                  setQuickCustomer({
                    ...quickCustomer,
                    address: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowQuickCustomerModal(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingQuickCustomer}
                  className="px-4 py-2 bg-amber-500 text-slate-900 font-semibold rounded-lg hover:bg-amber-400 text-sm disabled:opacity-50"
                >
                  {savingQuickCustomer ? "Adding..." : "Add & Select"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delivery & Payment Settlement Modal */}
      <PaymentSettlementModal
        order={settlementModal?.order}
        isEmbroidery={false}
        markDelivered={Boolean(settlementModal?.markDelivered)}
        onConfirm={handleSettlementConfirm}
        onClose={() => setSettlementModal(null)}
      />

      {/* Order Created Confirmation & Auto-Dispatch Modal */}
      <OrderCreatedModal
        order={createdOrderModal}
        isEmbroidery={false}
        autoWhatsApp={autoWhatsApp}
        onToggleAutoWhatsApp={handleToggleAutoWhatsApp}
        onWhatsApp={handleWhatsAppShare}
        onPrint={handlePrintSlip}
        onCopy={handleCopyTracking}
        onClose={() => setCreatedOrderModal(null)}
      />
    </div>
  );
};

export default AdminOrders;
