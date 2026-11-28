import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { FaTrash, FaEye, FaEyeSlash, FaUpload, FaEdit, FaCheck, FaTimes } from "react-icons/fa";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const MAX_TITLE_LENGTH = 100;
const MAX_SUBTITLE_LENGTH = 200;

const AdminBanners = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({ title: "", subtitle: "", order: 1 });

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/banners/admin/all");
      setBanners(res.data);
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("Failed to load banners:", error);
      }
      toast.error("Failed to load banners");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const validateImageFile = (selected) => {
    if (!ALLOWED_IMAGE_TYPES.includes(selected.type)) {
      return "Only JPG, PNG, and WebP images are allowed";
    }
    if (selected.size > MAX_IMAGE_SIZE) {
      return "Banner image must be under 2MB";
    }
    return null;
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;
    const fileError = validateImageFile(selected);
    if (fileError) {
      toast.error(fileError);
      e.target.value = "";
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error("Please select a banner image");
      return;
    }

    const fileError = validateImageFile(file);
    if (fileError) {
      toast.error(fileError);
      return;
    }

    if (title.trim().length > MAX_TITLE_LENGTH) {
      toast.error(`Title must be ${MAX_TITLE_LENGTH} characters or fewer`);
      return;
    }

    if (subtitle.trim().length > MAX_SUBTITLE_LENGTH) {
      toast.error(`Subtitle must be ${MAX_SUBTITLE_LENGTH} characters or fewer`);
      return;
    }

    const formData = new FormData();
    formData.append("image", file);
    formData.append("title", title.trim());
    formData.append("subtitle", subtitle.trim());

    try {
      setUploading(true);
      await api.post("/api/banners/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Banner uploaded!");
      setFile(null);
      setPreview("");
      setTitle("");
      setSubtitle("");
      fetchBanners();
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("Banner upload failed:", error);
      }
      toast.error(error.response?.data?.message || error.response?.data?.error || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      const res = await api.patch(`/api/banners/${id}/toggle`);
      toast.success(res.data.message);
      setBanners((prev) =>
        prev.map((b) => (b._id === id ? res.data.banner : b))
      );
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("Failed to toggle banner:", error);
      }
      toast.error("Failed to toggle banner");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this banner permanently?")) return;
    try {
      await api.delete(`/api/banners/${id}`);
      toast.success("Banner deleted");
      setBanners((prev) => prev.filter((b) => b._id !== id));
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("Failed to delete banner:", error);
      }
      toast.error("Failed to delete banner");
    }
  };

  const startEdit = (banner) => {
    setEditingId(banner._id);
    setEditData({
      title: banner.title || "",
      subtitle: banner.subtitle || "",
      order: banner.order ?? 1,
    });
  };

  const saveEdit = async (id) => {
    if (editData.title.trim().length > MAX_TITLE_LENGTH) {
      toast.error(`Title must be ${MAX_TITLE_LENGTH} characters or fewer`);
      return;
    }

    if (editData.subtitle.trim().length > MAX_SUBTITLE_LENGTH) {
      toast.error(`Subtitle must be ${MAX_SUBTITLE_LENGTH} characters or fewer`);
      return;
    }

    try {
      const res = await api.put(`/api/banners/${id}`, {
        ...editData,
        title: editData.title.trim(),
        subtitle: editData.subtitle.trim(),
        order: Number(editData.order),
      });
      toast.success("Banner updated");
      setBanners((prev) =>
        prev.map((b) => (b._id === id ? res.data.banner : b))
      );
      setEditingId(null);
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("Failed to update banner:", error);
      }
      toast.error("Failed to update banner");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Banner Management</h2>
          <p className="text-sm text-gray-500">
            Manage homepage hero banners (maximum 5 allowed to keep storage free).
          </p>
        </div>
        <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-semibold">
          {banners.length} / 5 Banners
        </span>
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4"
      >
        <h3 className="font-semibold text-slate-900">Add New Banner</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Banner Image (max 2MB)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              disabled={banners.length >= 5}
              className="w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
            />
            {preview && (
              <img
                src={preview}
                alt="Preview"
                className="mt-3 w-full h-24 object-cover rounded-lg border"
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Headline Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Festive Bridal Collection"
              maxLength={MAX_TITLE_LENGTH}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subtitle
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="e.g. Custom stitched for your big day"
              maxLength={MAX_SUBTITLE_LENGTH}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={uploading || banners.length >= 5}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-amber-500 text-slate-900 font-semibold rounded-lg hover:bg-amber-400 transition-all disabled:opacity-50"
        >
          <FaUpload />
          {uploading ? "Uploading..." : banners.length >= 5 ? "Limit Reached (5/5)" : "Upload Banner"}
        </button>
      </form>

      {/* Banner List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : banners.length === 0 ? (
        <div className="bg-white p-12 rounded-xl text-center text-gray-500 border border-gray-100">
          No banners uploaded yet. Homepage will show default hero gradient.
        </div>
      ) : (
        <div className="space-y-4">
          {banners.map((banner) => (
            <div
              key={banner._id}
              className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-center"
            >
              <img
                src={banner.imageUrl}
                alt={banner.title || "Banner"}
                className={`w-full md:w-56 h-32 object-cover rounded-lg ${
                  !banner.isActive ? "opacity-40" : ""
                }`}
              />

              <div className="flex-1 w-full">
                {editingId === banner._id ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={editData.title}
                      onChange={(e) =>
                        setEditData({ ...editData, title: e.target.value })
                      }
                      placeholder="Title"
                      maxLength={MAX_TITLE_LENGTH}
                      className="px-3 py-2 border rounded-lg text-sm"
                    />
                    <input
                      type="text"
                      value={editData.subtitle}
                      onChange={(e) =>
                        setEditData({ ...editData, subtitle: e.target.value })
                      }
                      placeholder="Subtitle"
                      maxLength={MAX_SUBTITLE_LENGTH}
                      className="px-3 py-2 border rounded-lg text-sm"
                    />
                    <input
                      type="number"
                      value={editData.order}
                      onChange={(e) =>
                        setEditData({ ...editData, order: e.target.value })
                      }
                      placeholder="Order"
                      className="px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          banner.isActive
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {banner.isActive ? "Active" : "Hidden"}
                      </span>
                      <span className="text-xs text-gray-400">
                        Order: {banner.order}
                      </span>
                    </div>
                    <h4 className="font-semibold text-slate-900">
                      {banner.title || "(No title)"}
                    </h4>
                    <p className="text-sm text-gray-500">
                      {banner.subtitle || "(No subtitle)"}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                {editingId === banner._id ? (
                  <>
                    <button
                      onClick={() => saveEdit(banner._id)}
                      className="px-3 py-2 bg-emerald-500 text-white rounded-lg text-xs font-medium flex items-center gap-1"
                    >
                      <FaCheck /> Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg text-xs font-medium flex items-center gap-1"
                    >
                      <FaTimes /> Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => handleToggle(banner._id)}
                      className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium text-gray-700 flex items-center gap-1"
                    >
                      {banner.isActive ? <FaEyeSlash /> : <FaEye />}
                      {banner.isActive ? "Hide" : "Show"}
                    </button>
                    <button
                      onClick={() => startEdit(banner)}
                      className="px-3 py-2 bg-blue-50 hover:bg-blue-100 rounded-lg text-xs font-medium text-blue-600 flex items-center gap-1"
                    >
                      <FaEdit /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(banner._id)}
                      className="px-3 py-2 bg-red-50 hover:bg-red-100 rounded-lg text-xs font-medium text-red-600 flex items-center gap-1"
                    >
                      <FaTrash /> Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminBanners;
