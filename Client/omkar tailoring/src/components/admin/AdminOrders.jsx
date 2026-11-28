import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import {
  FaPlus,
  FaTrash,
  FaEdit,
  FaTimes,
  FaCopy,
  FaWhatsapp,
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

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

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
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.dressType || !form.price) {
      toast.error("Dress type and price are required");
      return;
    }

    const payload = {
      ...form,
      price: Number(form.price),
      advance: Number(form.advance || 0),
    };
    if (!payload.customer) delete payload.customer;
    if (!payload.deliveryDate) delete payload.deliveryDate;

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
    });
    setEditingId(order._id);
    setShowForm(true);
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
    const cleanPhone = rawPhone.replace(/\D/g, "");

    if (!cleanPhone) {
      toast("No customer phone — opening WhatsApp contact picker");
      window.open(
        `https://wa.me/?text=${encodeURIComponent(msg)}`,
        "_blank",
        "noopener,noreferrer"
      );
      return;
    }

    const formattedPhone =
      cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

    window.open(
      `https://wa.me/${formattedPhone}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const filteredOrders =
    statusFilter === "All"
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Orders</h2>
          <p className="text-sm text-gray-500">
            Track ladies tailoring orders, payments, delivery dates, and share tracking updates.
          </p>
        </div>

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
            <select
              value={form.customer}
              onChange={(e) => setForm({ ...form, customer: e.target.value })}
              className="px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            >
              <option value="">-- Select Customer --</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>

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

            <input
              type="number"
              placeholder="Total Price (₹) *"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />

            <input
              type="number"
              placeholder="Advance Paid (₹)"
              value={form.advance}
              onChange={(e) => setForm({ ...form, advance: e.target.value })}
              className="px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />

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

      {/* Status Filter */}
      <div className="flex flex-wrap gap-2">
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
    </div>
  );
};

export default AdminOrders;
