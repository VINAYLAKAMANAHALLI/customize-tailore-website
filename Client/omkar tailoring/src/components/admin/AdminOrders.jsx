import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { FaPlus, FaTrash, FaEdit, FaTimes } from "react-icons/fa";

const STATUSES = ["Pending", "In Progress", "Ready", "Delivered"];

const statusBadge = {
  Pending: "bg-yellow-100 text-yellow-800",
  "In Progress": "bg-blue-100 text-blue-800",
  Ready: "bg-purple-100 text-purple-800",
  Delivered: "bg-emerald-100 text-emerald-800",
};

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
            Track tailoring orders, payments, and delivery dates.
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

            <input
              type="text"
              placeholder="Dress Type * (e.g. Blouse, Suit)"
              value={form.dressType}
              onChange={(e) => setForm({ ...form, dressType: e.target.value })}
              className="px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />

            <input
              type="text"
              placeholder="Work Type (e.g. Aari, Stitching)"
              value={form.workType}
              onChange={(e) => setForm({ ...form, workType: e.target.value })}
              className="px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />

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
              placeholder="Notes / Measurements"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />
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
                    {order.orderId}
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
                  <td className="py-3 px-4 text-right space-x-3">
                    <button
                      onClick={() => handleEdit(order)}
                      className="text-blue-600 hover:text-blue-800"
                      title="Edit"
                    >
                      <FaEdit className="inline" />
                    </button>
                    <button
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
