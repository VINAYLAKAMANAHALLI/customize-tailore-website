import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { FaSave, FaStore, FaMapMarkerAlt } from "react-icons/fa";

const INITIAL_SETTINGS = {
  shopName: "",
  tagline: "",
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  workingHours: "",
  mapEmbedUrl: "",
};

const AdminSettings = () => {
  const [form, setForm] = useState(INITIAL_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const res = await api.get("/api/settings");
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
        });
      } catch (error) {
        toast.error("Failed to load shop settings");
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await api.put("/api/settings", form);
      toast.success("Shop settings saved!");
    } catch (error) {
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
              placeholder="e.g. +91 98765 43210"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              WhatsApp Number
            </label>
            <input
              type="tel"
              value={form.whatsapp}
              onChange={handleChange("whatsapp")}
              placeholder="e.g. 919876543210"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />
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
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />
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
            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none text-sm"
          />
          <p className="mt-1.5 text-xs text-gray-500">
            Tip: Open Google Maps &rarr; Share &rarr; Embed a map &rarr; Copy HTML, then paste only the URL inside{" "}
            <code className="bg-gray-100 px-1 py-0.5 rounded">src="..."</code>.
          </p>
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
