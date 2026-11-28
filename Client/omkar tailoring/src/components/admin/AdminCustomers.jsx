import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { adminApis } from "../../api/apiService";
import Pagination from "../common/Pagination";
import SkeletonLoader from "../common/SkeletonLoader";
import {
  cleanPhone,
  isValidPhone,
  validateMeasurements,
  exportToCsv,
} from "../../utils/validators";
import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaTimes,
  FaRulerCombined,
  FaChevronDown,
  FaChevronUp,
  FaDownload,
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
  {
    key: "blouseLength",
    label: "Blouse Length",
    presets: ["12", "12.5", "13", "13.5", "14", "14.5", "15"],
  },
  {
    key: "chest",
    label: "Chest",
    presets: ["30", "32", "34", "36", "38", "40", "42", "44"],
  },
  {
    key: "waist",
    label: "Waist",
    presets: ["26", "28", "30", "32", "34", "36", "38", "40"],
  },
  {
    key: "shoulder",
    label: "Shoulder",
    presets: ["13", "13.5", "14", "14.5", "15", "15.5", "16"],
  },
  {
    key: "sleeveLength",
    label: "Sleeve Length",
    presets: ["4", "5", "6", "9", "10", "11", "15", "17"],
  },
  {
    key: "armhole",
    label: "Armhole",
    presets: ["14", "15", "16", "17", "18", "19"],
  },
  {
    key: "frontNeck",
    label: "Front Neck",
    presets: ["5.5", "6", "6.5", "7", "7.5", "8"],
  },
  {
    key: "backNeck",
    label: "Back Neck",
    presets: ["7", "8", "9", "10", "11", "12"],
  },
  {
    key: "kurtiLength",
    label: "Kurti Length",
    presets: ["36", "38", "40", "42", "44", "46"],
  },
  {
    key: "hip",
    label: "Hip",
    presets: ["34", "36", "38", "40", "42", "44", "46"],
  },
  {
    key: "salwarLength",
    label: "Salwar Length",
    presets: ["36", "38", "39", "40", "41", "42"],
  },
];

const MEASUREMENT_LABELS = Object.fromEntries(
  MEASUREMENT_FIELDS.map((f) => [f.key, f.label])
);

const NOTE_QUICK_TAGS = [
  "Princess Cut",
  "Boat Neck",
  "Deep Back",
  "Padded",
  "3/4 Sleeve",
  "Megna Sleeve",
  "Piping",
  "Back Hook",
  "Side Zip",
];

const normalizeMeasurements = (m = {}) => {
  const result = { ...EMPTY_MEASUREMENTS };
  for (const key of Object.keys(EMPTY_MEASUREMENTS)) {
    result[key] = m?.[key] ?? "";
  }
  return result;
};

const countFilledMeasurements = (m = {}) =>
  MEASUREMENT_FIELDS.filter(({ key }) => String(m?.[key] || "").trim() !== "")
    .length;

const toggleNoteTag = (currentNotes = "", tag) => {
  const parts = String(currentNotes)
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  const exists = parts.some((p) => p.toLowerCase() === tag.toLowerCase());
  if (exists) {
    return parts
      .filter((p) => p.toLowerCase() !== tag.toLowerCase())
      .join(", ");
  }
  return [...parts, tag].join(", ");
};

const hasNoteTag = (currentNotes = "", tag) => {
  const parts = String(currentNotes)
    .split(",")
    .map((p) => p.trim().toLowerCase());
  return parts.includes(tag.toLowerCase());
};

const MeasurementEditor = ({
  measurements,
  onChange,
  errors = {},
  gridClassName = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
}) => (
  <div className="space-y-4">
    <div className={gridClassName}>
      {MEASUREMENT_FIELDS.map(({ key, label, presets }) => {
        const currentVal = String(measurements[key] ?? "").trim();
        const fieldError = errors[key];
        return (
          <div
            key={key}
            className={`p-2.5 rounded-lg border ${
              fieldError
                ? "border-red-300 bg-red-50/40"
                : "border-gray-200 bg-gray-50/40"
            }`}
          >
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              {label}
            </label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="Type or choose (in)"
              value={measurements[key] ?? ""}
              onChange={(e) => onChange(key, e.target.value)}
              className={`w-full px-3 py-1.5 text-sm bg-white rounded-md border outline-none focus:ring-2 focus:ring-amber-400 ${
                fieldError ? "border-red-400" : "border-gray-300"
              }`}
            />
            {fieldError && (
              <p className="text-[11px] text-red-600 mt-1">{fieldError}</p>
            )}
            <div className="flex flex-wrap gap-1 mt-2">
              {presets.map((preset) => {
                const isSelected = currentVal === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChange(key, preset)}
                    className={`px-2 py-0.5 text-[11px] font-medium rounded border transition-colors ${
                      isSelected
                        ? "bg-amber-500 text-slate-900 border-amber-500 font-semibold"
                        : "bg-white text-gray-600 border-gray-200 hover:border-amber-400 hover:text-slate-900"
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>

    <div>
      <label className="block text-xs font-semibold text-gray-700 mb-1.5">
        Measurement Notes
      </label>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {NOTE_QUICK_TAGS.map((tag) => {
          const active = hasNoteTag(measurements.notes, tag);
          return (
            <button
              key={tag}
              type="button"
              onClick={() =>
                onChange("notes", toggleNoteTag(measurements.notes, tag))
              }
              className={`px-2.5 py-1 text-xs font-medium rounded-full border transition-colors ${
                active
                  ? "bg-amber-500 text-slate-900 border-amber-500 font-semibold"
                  : "bg-white text-gray-600 border-gray-300 hover:border-amber-400 hover:text-slate-900"
              }`}
            >
              {active ? `✓ ${tag}` : `+ ${tag}`}
            </button>
          );
        })}
      </div>
      <textarea
        rows={2}
        placeholder="e.g. Deep back neck with dori, loose sleeve fitting..."
        value={measurements.notes ?? ""}
        onChange={(e) => onChange("notes", e.target.value)}
        className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
      />
    </div>
  </div>
);

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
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
  const [showMeasurementsInForm, setShowMeasurementsInForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    gender: "Female",
    measurements: { ...EMPTY_MEASUREMENTS },
  });

  // Quick Measurements Modal state
  const [measurementModalCustomer, setMeasurementModalCustomer] = useState(null);
  const [modalMeasurements, setModalMeasurements] = useState({
    ...EMPTY_MEASUREMENTS,
  });
  const [modalErrors, setModalErrors] = useState({});
  const [savingMeasurements, setSavingMeasurements] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApis.getAllCustomers({
        page,
        limit,
        search: debouncedSearch || undefined,
      });
      const payload = res.data;

      if (Array.isArray(payload)) {
        setCustomers(payload);
        setPagination({
          total: payload.length,
          page: 1,
          limit: payload.length || limit,
          totalPages: 1,
        });
      } else {
        const list = Array.isArray(payload?.data) ? payload.data : [];
        const meta = payload?.pagination || {};
        setCustomers(list);
        setPagination({
          total: meta.total ?? list.length,
          page: meta.page ?? page,
          limit: meta.limit ?? limit,
          totalPages: meta.totalPages ?? 1,
        });
      }
    } catch (error) {
      toast.error("Failed to load customers");
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const resetForm = useCallback(() => {
    setForm({
      name: "",
      phone: "",
      address: "",
      gender: "Female",
      measurements: { ...EMPTY_MEASUREMENTS },
    });
    setFormErrors({});
    setEditingId(null);
    setShowForm(false);
    setShowMeasurementsInForm(false);
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      const errors = {};
      const trimmedName = form.name.trim();
      const normalizedPhone = cleanPhone(form.phone);

      if (trimmedName.length < 2) {
        errors.name = "Name must be at least 2 characters";
      }
      if (!isValidPhone(form.phone)) {
        errors.phone = "Enter a valid 10-digit mobile number";
      }

      const measurementCheck = validateMeasurements(
        form.measurements,
        MEASUREMENT_LABELS
      );
      if (!measurementCheck.valid) {
        Object.assign(errors, measurementCheck.errors);
        setShowMeasurementsInForm(true);
      }

      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        toast.error(
          errors.name ||
            errors.phone ||
            measurementCheck.message ||
            "Check form fields"
        );
        return;
      }

      setFormErrors({});
      const payload = {
        ...form,
        name: trimmedName,
        phone: normalizedPhone,
      };

      try {
        if (editingId) {
          const res = await adminApis.updateCustomer(editingId, payload);
          toast.success("Customer updated");
          setCustomers((prev) =>
            prev.map((c) => (c._id === editingId ? res.data.customer : c))
          );
        } else {
          await adminApis.addCustomer(payload);
          toast.success("Customer added");
          if (page !== 1) {
            setPage(1);
          } else {
            fetchCustomers();
          }
        }
        resetForm();
      } catch (error) {
        toast.error(error.response?.data?.message || "Operation failed");
      }
    },
    [form, editingId, page, fetchCustomers, resetForm]
  );

  const handleEdit = useCallback((customer) => {
    setForm({
      name: customer.name || "",
      phone: customer.phone || "",
      address: customer.address || "",
      gender: customer.gender || "Female",
      measurements: normalizeMeasurements(customer.measurements),
    });
    setFormErrors({});
    setEditingId(customer._id);
    setShowForm(true);
    setShowMeasurementsInForm(countFilledMeasurements(customer.measurements) > 0);
  }, []);

  const handleDelete = useCallback(
    async (id) => {
      if (!window.confirm("Delete this customer?")) return;
      try {
        await adminApis.deleteCustomer(id);
        toast.success("Customer deleted");
        if (customers.length === 1 && page > 1) {
          setPage((p) => Math.max(1, p - 1));
        } else {
          fetchCustomers();
        }
      } catch (error) {
        toast.error("Failed to delete customer");
      }
    },
    [customers.length, page, fetchCustomers]
  );

  const openMeasurementsModal = useCallback((customer) => {
    setMeasurementModalCustomer(customer);
    setModalMeasurements(normalizeMeasurements(customer.measurements));
    setModalErrors({});
  }, []);

  const closeMeasurementsModal = useCallback(() => {
    setMeasurementModalCustomer(null);
    setModalMeasurements({ ...EMPTY_MEASUREMENTS });
    setModalErrors({});
  }, []);

  const handleSaveModalMeasurements = useCallback(
    async (e) => {
      e.preventDefault();
      if (!measurementModalCustomer) return;

      const measurementCheck = validateMeasurements(
        modalMeasurements,
        MEASUREMENT_LABELS
      );
      if (!measurementCheck.valid) {
        setModalErrors(measurementCheck.errors);
        toast.error(measurementCheck.message);
        return;
      }
      setModalErrors({});

      try {
        setSavingMeasurements(true);
        const res = await adminApis.updateCustomer(
          measurementModalCustomer._id,
          {
            name: measurementModalCustomer.name,
            phone: measurementModalCustomer.phone,
            address: measurementModalCustomer.address || "",
            gender: measurementModalCustomer.gender || "Female",
            measurements: modalMeasurements,
          }
        );
        toast.success("Measurements saved!");
        setCustomers((prev) =>
          prev.map((c) =>
            c._id === measurementModalCustomer._id ? res.data.customer : c
          )
        );
        closeMeasurementsModal();
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to save measurements"
        );
      } finally {
        setSavingMeasurements(false);
      }
    },
    [measurementModalCustomer, modalMeasurements, closeMeasurementsModal]
  );

  const csvHeaders = useMemo(
    () => [
      { key: "customerId", label: "Customer ID" },
      { key: "name", label: "Name" },
      { key: "phone", label: "Phone" },
      { key: "gender", label: "Gender" },
      { key: "address", label: "Address" },
      ...MEASUREMENT_FIELDS.map(({ key, label }) => ({ key, label })),
      { key: "notes", label: "Measurement Notes" },
    ],
    []
  );

  const handleExportCsv = useCallback(() => {
    if (customers.length === 0) {
      toast.error("No customers to export");
      return;
    }

    const rows = customers.map((c) => {
      const m = c.measurements || {};
      const row = {
        customerId: c.customerId || "",
        name: c.name || "",
        phone: c.phone || "",
        gender: c.gender || "Female",
        address: c.address || "",
        notes: m.notes || "",
      };
      for (const { key } of MEASUREMENT_FIELDS) {
        row[key] = m[key] ?? "";
      }
      return row;
    });

    exportToCsv(
      `customers-${new Date().toISOString().slice(0, 10)}.csv`,
      rows,
      csvHeaders
    );
    toast.success(`Exported ${rows.length} customer(s)`);
  }, [customers, csvHeaders]);

  const handleLimitChange = useCallback((newLimit) => {
    setLimit(newLimit);
    setPage(1);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Customers</h2>
          <p className="text-sm text-gray-500">
            Manage ladies customer records, contact details, and saved measurements.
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
            <FaPlus /> Add Customer
          </button>
        </div>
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
            <div>
              <input
                type="text"
                placeholder="Full Name *"
                value={form.name}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                  if (formErrors.name) {
                    setFormErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                className={`w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-amber-400 outline-none ${
                  formErrors.name ? "border-red-400" : "border-gray-300"
                }`}
              />
              {formErrors.name && (
                <p className="text-xs text-red-600 mt-1">{formErrors.name}</p>
              )}
            </div>

            <div>
              <input
                type="tel"
                placeholder="Phone Number * (10 digits)"
                value={form.phone}
                onChange={(e) => {
                  setForm({ ...form, phone: e.target.value });
                  if (formErrors.phone) {
                    setFormErrors((prev) => ({ ...prev, phone: undefined }));
                  }
                }}
                className={`w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-amber-400 outline-none ${
                  formErrors.phone ? "border-red-400" : "border-gray-300"
                }`}
              />
              {formErrors.phone && (
                <p className="text-xs text-red-600 mt-1">{formErrors.phone}</p>
              )}
            </div>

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
                Measurements (in inches — choose preset or type custom)
              </span>
              {showMeasurementsInForm ? <FaChevronUp /> : <FaChevronDown />}
            </button>

            {showMeasurementsInForm && (
              <div className="p-4 bg-white">
                <MeasurementEditor
                  measurements={form.measurements}
                  errors={formErrors}
                  onChange={(key, value) => {
                    setForm((prev) => ({
                      ...prev,
                      measurements: {
                        ...prev.measurements,
                        [key]: value,
                      },
                    }));
                    if (formErrors[key]) {
                      setFormErrors((prev) => ({ ...prev, [key]: undefined }));
                    }
                  }}
                />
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
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search by name, phone, or ID..."
          className="w-full pl-10 pr-4 py-2.5 bg-white rounded-lg border border-gray-200 focus:ring-2 focus:ring-amber-400 outline-none"
        />
      </div>

      {/* Table */}
      {loading ? (
        <SkeletonLoader type="table" rows={6} />
      ) : customers.length === 0 ? (
        <div className="bg-white p-12 rounded-xl text-center text-gray-500 border border-gray-100">
          No customers found.
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase">
                  <th className="py-3 px-4">Sl. No.</th>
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
                {customers.map((c, index) => {
                  const filledCount = countFilledMeasurements(c.measurements);
                  const slNo = (page - 1) * limit + index + 1;
                  return (
                    <tr key={c._id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-500 font-medium">
                        {slNo}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-amber-600 font-semibold">
                        {c.customerId}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900">
                        {c.name}
                      </td>
                      <td className="py-3 px-4 text-gray-600">{c.phone}</td>
                      <td className="py-3 px-4 text-gray-600">
                        {c.gender || "Female"}
                      </td>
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

      {/* Measurements View/Edit Modal */}
      {measurementModalCustomer && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <FaRulerCombined className="text-amber-500" />
                  Measurements — {measurementModalCustomer.name}
                </h3>
                <p className="text-xs text-gray-500">
                  {measurementModalCustomer.customerId} •{" "}
                  {measurementModalCustomer.phone}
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

            <form
              onSubmit={handleSaveModalMeasurements}
              className="p-5 space-y-4"
            >
              <MeasurementEditor
                measurements={modalMeasurements}
                errors={modalErrors}
                gridClassName="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
                onChange={(key, value) => {
                  setModalMeasurements((prev) => ({
                    ...prev,
                    [key]: value,
                  }));
                  if (modalErrors[key]) {
                    setModalErrors((prev) => ({ ...prev, [key]: undefined }));
                  }
                }}
              />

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
