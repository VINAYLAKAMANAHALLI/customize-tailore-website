import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { cleanPhone, isValidPhone, exportToCsv } from "../../utils/validators";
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
  "Piping",
  "Embroidery",
  "Fall & Pico",
  "Alteration",
];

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
  const [search, setSearch] = useState("");
  const [dueSoonOnly, setDueSoonOnly] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showSnapshotEditor, setShowSnapshotEditor] = useState(false);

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
    measurementsSnapshot: null,
  });

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [ordersRes, customersRes] = await Promise.all([
        api.get("/api/orders"),
        api.get("/api/customers"),
      ]);
      setOrders(ordersRes.data);
      setCustomers(customersRes.data);
    } catch (error) {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const resetForm = () => {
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
      measurementsSnapshot: null,
    });
    setEditingId(null);
    setShowForm(false);
    setShowSnapshotEditor(false);
  };

  const priceNum = Number(form.price);
  const advanceNum = Number(form.advance === "" ? 0 : form.advance);
  const isPriceValid = form.price !== "" && !Number.isNaN(priceNum) && priceNum > 0;
  const isAdvanceValid = !Number.isNaN(advanceNum) && advanceNum >= 0;
  const isAdvanceOverPrice = isPriceValid && isAdvanceValid && advanceNum > priceNum;
  const liveBalance =
    (Number.isNaN(priceNum) ? 0 : priceNum) -
    (Number.isNaN(advanceNum) ? 0 : advanceNum);

  const selectedCustomer = customers.find((c) => c._id === form.customer) || null;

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
      const res = await api.post("/api/customers/add", {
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
    if (!hasAnyMeasurement(payload.measurementsSnapshot)) {
      delete payload.measurementsSnapshot;
    }

    try {
      if (editingId) {
        await api.put(`/api/orders/${editingId}`, payload);
        toast.success("Order updated");
      } else {
        await api.post("/api/orders/create", payload);
        toast.success("Order created");
      }
      resetForm();
      fetchAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save order");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/api/orders/${id}/status`, { status });
      toast.success(`Status updated to ${status}`);
      setOrders((prev) =>
        prev.map((o) => (o._id === id ? { ...o, status } : o))
      );
    } catch (error) {
      toast.error("Failed to update status");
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
      measurementsSnapshot: hasSnapshot
        ? normalizeMeasurements(order.measurementsSnapshot)
        : null,
    });
    setEditingId(order._id);
    setShowForm(true);
    setShowSnapshotEditor(hasSnapshot);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this order?")) return;
    try {
      await api.delete(`/api/orders/${id}`);
      toast.success("Order deleted");
      setOrders((prev) => prev.filter((o) => o._id !== id));
    } catch (error) {
      toast.error("Failed to delete order");
    }
  };

  const buildTrackingMessage = (order) => {
    const balance = order.balance ?? order.price - (order.advance || 0);
    const delivery = order.deliveryDate
      ? new Date(order.deliveryDate).toLocaleDateString("en-IN")
      : "To be confirmed";
    const trackUrl = `${window.location.origin}/track-order`;

    return [
      `Hello ${order.customer?.name || "Customer"},`,
      `Your tailoring order update:`,
      `Order ID: ${order.orderId}`,
      `Dress: ${order.dressType}`,
      `Status: ${order.status}`,
      `Delivery Date: ${delivery}`,
      `Balance Due: ₹${balance}`,
      `Track your order anytime: ${trackUrl}`,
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

  const todayDate = new Date();
  const tomorrowDate = new Date();
  tomorrowDate.setDate(todayDate.getDate() + 1);
  const todayYmd = toLocalYmd(todayDate);
  const tomorrowYmd = toLocalYmd(tomorrowDate);

  const filteredOrders = orders.filter((o) => {
    if (statusFilter !== "All" && o.status !== statusFilter) return false;

    if (dueSoonOnly) {
      const ymd = toLocalYmd(o.deliveryDate);
      if (ymd !== todayYmd && ymd !== tomorrowYmd) return false;
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const matches =
        o.orderId?.toLowerCase().includes(q) ||
        o.customer?.name?.toLowerCase().includes(q) ||
        o.customer?.phone?.toLowerCase().includes(q) ||
        o.dressType?.toLowerCase().includes(q);
      if (!matches) return false;
    }

    return true;
  });

  const handleExportCsv = () => {
    if (filteredOrders.length === 0) {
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

    const rows = filteredOrders.map((o) => ({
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
  };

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
              <input
                type="text"
                list="workTypeSuggestions"
                placeholder="Work Type (e.g. Aari / Maggam Work)"
                value={form.workType}
                onChange={(e) => setForm({ ...form, workType: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
              />
              <datalist id="workTypeSuggestions">
                {WORK_TYPE_PRESETS.map((preset) => (
                  <option key={preset} value={preset} />
                ))}
              </datalist>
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
            </div>

            <input
              type="date"
              value={form.deliveryDate}
              onChange={(e) =>
                setForm({ ...form, deliveryDate: e.target.value })
              }
              className="px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />

            <input
              type="text"
              placeholder="Notes / Fitting Instructions"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />
          </div>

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

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {["All", ...STATUSES].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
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
            onClick={() => setDueSoonOnly((prev) => !prev)}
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
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, name, phone, dress..."
            className="w-full pl-10 pr-4 py-2 bg-white rounded-lg border border-gray-200 focus:ring-2 focus:ring-amber-400 outline-none text-sm"
          />
        </div>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white p-12 rounded-xl text-center text-gray-500 border border-gray-100">
          No orders found.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase">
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
              {filteredOrders.map((order) => (
                <tr key={order._id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 font-mono text-xs text-amber-600 font-semibold">
                    <div>{order.orderId}</div>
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
                    <div className="font-medium text-slate-800">
                      {order.dressType}
                    </div>
                    <div className="text-xs text-gray-400">
                      {order.workType || "Standard"}
                    </div>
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
                  <td className="py-3 px-4 font-semibold text-red-600">
                    ₹{order.balance ?? order.price - (order.advance || 0)}
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-600">
                    {order.deliveryDate
                      ? new Date(order.deliveryDate).toLocaleDateString("en-IN")
                      : "—"}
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
              ))}
            </tbody>
          </table>
        </div>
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
    </div>
  );
};

export default AdminOrders;
