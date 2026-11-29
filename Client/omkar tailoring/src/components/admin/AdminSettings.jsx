import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { adminApis } from "../../api/apiService";
import { useSettings } from "../../context/SettingsContext";
import { FaSave, FaStore, FaMapMarkerAlt, FaBullseye } from "react-icons/fa";

const PHONE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HTTP_URL_REGEX = /^https?:\/\/.+/i;

const INITIAL_SETTINGS = {
  shopName: "",
  tagline: "",
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  workingHours: "",
  mapEmbedUrl: "",
  monthlyRevenueTarget: "75000",
  monthlyOrdersTarget: "50",
};

const AdminSettings = () => {
  const { refreshSettings } = useSettings();
  const [form, setForm] = useState(INITIAL_SETTINGS);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const res = await adminApis.getSettings();
        const data = res.data?.settings || res.data || {};
        setForm({
          shopName: data.shopName || "",
          tagline: data.tagline || "",
          phone: data.phone || "",
          whatsapp: data.whatsapp || "",
          email: data.email || "",
          address: data.address || "",
          workingHours: data.workingHours || "",
          mapEmbedUrl: data.mapEmbedUrl || "",
          monthlyRevenueTarget:
            data.monthlyRevenueTarget !== undefined
              ? String(data.monthlyRevenueTarget)
              : "75000",
          monthlyOrdersTarget:
            data.monthlyOrdersTarget !== undefined
              ? String(data.monthlyOrdersTarget)
              : "50",
        });
      } catch (error) {
        if (import.meta.env.DEV) {
          console.error("Failed to load shop settings:", error);
        }
        toast.error("Failed to load shop settings");
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = () => {
    const nextErrors = {};
    const email = form.email.trim();
    const phone = form.phone.trim();
    const whatsapp = form.whatsapp.trim();
    const mapEmbedUrl = form.mapEmbedUrl.trim();

    if (phone && !PHONE_REGEX.test(phone)) {
      nextErrors.phone = "Enter a valid 10-digit mobile number";
    }
    if (whatsapp && !PHONE_REGEX.test(whatsapp)) {
      nextErrors.whatsapp = "Enter a valid 10-digit WhatsApp number";
    }
    if (email && !EMAIL_REGEX.test(email)) {
      nextErrors.email = "Enter a valid email address";
    }
    if (mapEmbedUrl && !HTTP_URL_REGEX.test(mapEmbedUrl)) {
      nextErrors.mapEmbedUrl = "Map Embed URL must start with https:// or http://";
    }
    if (
      form.monthlyRevenueTarget !== "" &&
      (Number.isNaN(Number(form.monthlyRevenueTarget)) ||
        Number(form.monthlyRevenueTarget) < 0)
    ) {
      nextErrors.monthlyRevenueTarget = "Revenue target must be 0 or more";
    }
    if (
      form.monthlyOrdersTarget !== "" &&
      (Number.isNaN(Number(form.monthlyOrdersTarget)) ||
        Number(form.monthlyOrdersTarget) < 0)
    ) {
      nextErrors.monthlyOrdersTarget = "Orders target must be 0 or more";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0 ? null : Object.values(nextErrors)[0];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const firstError = validateForm();
    if (firstError) {
      toast.error(firstError);
      return;
    }

    try {
      setSaving(true);
      await adminApis.updateSettings({
        ...form,
        phone: form.phone.trim(),
        whatsapp: form.whatsapp.trim(),
        email: form.email.trim(),
        mapEmbedUrl: form.mapEmbedUrl.trim(),
        monthlyRevenueTarget: Number(form.monthlyRevenueTarget || 0),
        monthlyOrdersTarget: Number(form.monthlyOrdersTarget || 0),
      });
      await refreshSettings();
      toast.success("Shop settings saved!");
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("Failed to save settings:", error);
      }
      toast.error(error.response?.data?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Shop Settings</h2>
        <p className="text-sm text-gray-500">
          Update boutique name, contact details, working hours, and Google Maps location.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-6"
      >
        <div className="flex items-center gap-2 text-slate-900 font-semibold border-b border-gray-100 pb-3">
          <FaStore className="text-amber-500" />
          <span>Boutique Information</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Shop Name
            </label>
            <input
              type="text"
              value={form.shopName}
              onChange={handleChange("shopName")}
              placeholder="e.g. Omkar Ladies Tailors"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tagline
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={handleChange("tagline")}
              placeholder="e.g. Bespoke Ladies & Bridal Stitching"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={handleChange("phone")}
              placeholder="e.g. 9876543210"
              maxLength={10}
              className={`w-full px-4 py-2.5 rounded-lg border ${errors.phone ? "border-red-500" : "border-gray-300"} focus:ring-2 focus:ring-amber-400 outline-none`}
            />
            {errors.phone && (
              <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              WhatsApp Number
            </label>
            <input
              type="tel"
              value={form.whatsapp}
              onChange={handleChange("whatsapp")}
              placeholder="e.g. 9876543210"
              maxLength={10}
              className={`w-full px-4 py-2.5 rounded-lg border ${errors.whatsapp ? "border-red-500" : "border-gray-300"} focus:ring-2 focus:ring-amber-400 outline-none`}
            />
            {errors.whatsapp && (
              <p className="text-red-500 text-xs mt-1">{errors.whatsapp}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={form.email}
              onChange={handleChange("email")}
              placeholder="e.g. contact@omkartailors.com"
              className={`w-full px-4 py-2.5 rounded-lg border ${errors.email ? "border-red-500" : "border-gray-300"} focus:ring-2 focus:ring-amber-400 outline-none`}
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Working Hours
            </label>
            <input
              type="text"
              value={form.workingHours}
              onChange={handleChange("workingHours")}
              placeholder="e.g. Mon - Sat: 10:00 AM - 8:30 PM"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Shop Address
          </label>
          <textarea
            rows={2}
            value={form.address}
            onChange={handleChange("address")}
            placeholder="Full boutique address..."
            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1">
            <FaMapMarkerAlt className="text-amber-500" />
            Google Maps Embed URL (`src`)
          </label>
          <input
            type="url"
            value={form.mapEmbedUrl}
            onChange={handleChange("mapEmbedUrl")}
            placeholder="https://www.google.com/maps/embed?pb=..."
            className={`w-full px-4 py-2.5 rounded-lg border ${errors.mapEmbedUrl ? "border-red-500" : "border-gray-300"} focus:ring-2 focus:ring-amber-400 outline-none text-sm`}
          />
          {errors.mapEmbedUrl && (
            <p className="text-red-500 text-xs mt-1">{errors.mapEmbedUrl}</p>
          )}
          <p className="mt-1.5 text-xs text-gray-500">
            Tip: Open Google Maps &rarr; Share &rarr; Embed a map &rarr; Copy HTML, then paste only the URL inside{" "}
            <code className="bg-gray-100 px-1 py-0.5 rounded">src="..."</code>.
          </p>
        </div>

        {/* Monthly Goals & Targets */}
        <div className="pt-4 border-t border-gray-200">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-800 mb-3">
            <FaBullseye className="text-amber-500" />
            Monthly Goals &amp; Targets (Shown on Dashboard Overview)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Monthly Revenue Target (₹)
              </label>
              <input
                type="number"
                min="0"
                step="500"
                value={form.monthlyRevenueTarget}
                onChange={handleChange("monthlyRevenueTarget")}
                placeholder="e.g. 75000"
                className={`w-full px-4 py-2.5 rounded-lg border ${
                  errors.monthlyRevenueTarget ? "border-red-500" : "border-gray-300"
                } focus:ring-2 focus:ring-amber-400 outline-none`}
              />
              {errors.monthlyRevenueTarget && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.monthlyRevenueTarget}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Monthly Orders Target
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.monthlyOrdersTarget}
                onChange={handleChange("monthlyOrdersTarget")}
                placeholder="e.g. 50"
                className={`w-full px-4 py-2.5 rounded-lg border ${
                  errors.monthlyOrdersTarget ? "border-red-500" : "border-gray-300"
                } focus:ring-2 focus:ring-amber-400 outline-none`}
              />
              {errors.monthlyOrdersTarget && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.monthlyOrdersTarget}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-amber-500 text-slate-900 font-semibold rounded-lg hover:bg-amber-400 transition-all disabled:opacity-50"
          >
            <FaSave />
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;
