import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaTimes,
  FaRulerCombined,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa";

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

const normalizeMeasurements = (m = {}) => {
  const result = { ...EMPTY_MEASUREMENTS };
  for (const key of Object.keys(EMPTY_MEASUREMENTS)) {
    result[key] = m?.[key] ?? "";
  }
  return result;
};

const countFilledMeasurements = (m = {}) =>
  MEASUREMENT_FIELDS.filter(({ key }) => String(m?.[key] || "").trim() !== "").length;

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showMeasurementsInForm, setShowMeasurementsInForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    gender: "Female",
    measurements: { ...EMPTY_MEASUREMENTS },
  });

  // Quick Measurements Modal state
  const [measurementModalCustomer, setMeasurementModalCustomer] = useState(null);
  const [modalMeasurements, setModalMeasurements] = useState({ ...EMPTY_MEASUREMENTS });
  const [savingMeasurements, setSavingMeasurements] = useState(false);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/customers");
      setCustomers(res.data);
    } catch (error) {
      toast.error("Failed to load customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const resetForm = () => {
    setForm({
      name: "",
      phone: "",
      address: "",
      gender: "Female",
      measurements: { ...EMPTY_MEASUREMENTS },
    });
    setEditingId(null);
    setShowForm(false);
    setShowMeasurementsInForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) {
      toast.error("Name and phone are required");
      return;
    }

    try {
      if (editingId) {
        const res = await api.put(`/api/customers/${editingId}`, form);
        toast.success("Customer updated");
        setCustomers((prev) =>
          prev.map((c) => (c._id === editingId ? res.data.customer : c))
        );
      } else {
        const res = await api.post("/api/customers/add", form);
        toast.success("Customer added");
        setCustomers((prev) => [res.data.customer, ...prev]);
      }
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (customer) => {
    setForm({
      name: customer.name || "",
      phone: customer.phone || "",
      address: customer.address || "",
      gender: customer.gender || "Female",
      measurements: normalizeMeasurements(customer.measurements),
    });
    setEditingId(customer._id);
    setShowForm(true);
    setShowMeasurementsInForm(countFilledMeasurements(customer.measurements) > 0);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this customer?")) return;
    try {
      await api.delete(`/api/customers/${id}`);
      toast.success("Customer deleted");
      setCustomers((prev) => prev.filter((c) => c._id !== id));
    } catch (error) {
      toast.error("Failed to delete customer");
    }
  };

  const openMeasurementsModal = (customer) => {
    setMeasurementModalCustomer(customer);
    setModalMeasurements(normalizeMeasurements(customer.measurements));
  };

  const closeMeasurementsModal = () => {
    setMeasurementModalCustomer(null);
    setModalMeasurements({ ...EMPTY_MEASUREMENTS });
  };

  const handleSaveModalMeasurements = async (e) => {
    e.preventDefault();
    if (!measurementModalCustomer) return;

    try {
      setSavingMeasurements(true);
      const res = await api.put(`/api/customers/${measurementModalCustomer._id}`, {
        name: measurementModalCustomer.name,
        phone: measurementModalCustomer.phone,
        address: measurementModalCustomer.address || "",
        gender: measurementModalCustomer.gender || "Female",
        measurements: modalMeasurements,
      });
      toast.success("Measurements saved!");
      setCustomers((prev) =>
        prev.map((c) =>
          c._id === measurementModalCustomer._id ? res.data.customer : c
        )
      );
      closeMeasurementsModal();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save measurements");
    } finally {
      setSavingMeasurements(false);
    }
  };

  const filtered = customers.filter(
    (c) =>
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.phone?.includes(search) ||
      c.customerId?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Customers</h2>
          <p className="text-sm text-gray-500">
            Manage ladies customer records, contact details, and saved measurements.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-500 text-slate-900 font-semibold rounded-lg hover:bg-amber-400 transition-all"
        >
          <FaPlus /> Add Customer
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-xl shadow-sm border border-amber-200 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">
              {editingId ? "Edit Customer" : "Add New Customer"}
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
            <input
              type="text"
              placeholder="Full Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />
            <input
              type="tel"
              placeholder="Phone Number *"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            >
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            <input
              type="text"
              placeholder="Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />
          </div>

          {/* Expandable Measurements Section */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setShowMeasurementsInForm((prev) => !prev)}
              className="w-full px-4 py-2.5 bg-amber-50/70 hover:bg-amber-50 flex items-center justify-between text-sm font-semibold text-slate-800 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <FaRulerCombined className="text-amber-600" />
                Measurements (in inches)
              </span>
              {showMeasurementsInForm ? <FaChevronUp /> : <FaChevronDown />}
            </button>

            {showMeasurementsInForm && (
              <div className="p-4 space-y-4 bg-white">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {MEASUREMENT_FIELDS.map(({ key, label }) => (
                    <div key={key}>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {label}
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 14.5"
                        value={form.measurements[key]}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            measurements: {
                              ...form.measurements,
                              [key]: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Measurement Notes
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Deep back neck with dori, loose sleeve fitting..."
                    value={form.measurements.notes}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        measurements: {
                          ...form.measurements,
                          notes: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="px-6 py-2 bg-amber-500 text-slate-900 font-semibold rounded-lg hover:bg-amber-400"
            >
              {editingId ? "Save Changes" : "Save Customer"}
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

      {/* Search */}
      <div className="relative max-w-md">
        <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, phone, or ID..."
          className="w-full pl-10 pr-4 py-2.5 bg-white rounded-lg border border-gray-200 focus:ring-2 focus:ring-amber-400 outline-none"
        />
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-12 rounded-xl text-center text-gray-500 border border-gray-100">
          No customers found.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Gender</th>
                <th className="py-3 px-4">Address</th>
                <th className="py-3 px-4">Measurements</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filtered.map((c) => {
                const filledCount = countFilledMeasurements(c.measurements);
                return (
                  <tr key={c._id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-mono text-xs text-amber-600 font-semibold">
                      {c.customerId}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {c.name}
                    </td>
                    <td className="py-3 px-4 text-gray-600">{c.phone}</td>
                    <td className="py-3 px-4 text-gray-600">{c.gender || "Female"}</td>
                    <td className="py-3 px-4 text-gray-500 max-w-xs truncate">
                      {c.address || "—"}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => openMeasurementsModal(c)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                          filledCount > 0
                            ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                        title="View or Edit Measurements"
                      >
                        <FaRulerCombined size={11} />
                        Measurements
                        {filledCount > 0 && (
                          <span className="bg-amber-500 text-white text-[10px] px-1.5 py-0.2 rounded-full">
                            {filledCount}
                          </span>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right space-x-3">
                      <button
                        onClick={() => handleEdit(c)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Edit"
                      >
                        <FaEdit className="inline" />
                      </button>
                      <button
                        onClick={() => handleDelete(c._id)}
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
      )}

      {/* Measurements View/Edit Modal */}
      {measurementModalCustomer && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
              <div>
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <FaRulerCombined className="text-amber-500" />
                  Measurements — {measurementModalCustomer.name}
                </h3>
                <p className="text-xs text-gray-500">
                  {measurementModalCustomer.customerId} • {measurementModalCustomer.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={closeMeasurementsModal}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSaveModalMeasurements} className="p-5 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {MEASUREMENT_FIELDS.map(({ key, label }) => (
                  <div key={key}>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      {label}
                    </label>
                    <input
                      type="text"
                      placeholder="—"
                      value={modalMeasurements[key]}
                      onChange={(e) =>
                        setModalMeasurements((prev) => ({
                          ...prev,
                          [key]: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Special fitting notes..."
                  value={modalMeasurements.notes}
                  onChange={(e) =>
                    setModalMeasurements((prev) => ({
                      ...prev,
                      notes: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={closeMeasurementsModal}
                  className="px-5 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={savingMeasurements}
                  className="px-5 py-2 bg-amber-500 text-slate-900 font-semibold rounded-lg hover:bg-amber-400 text-sm disabled:opacity-50"
                >
                  {savingMeasurements ? "Saving..." : "Save Measurements"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomers;
