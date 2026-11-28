import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { FaTrash, FaEye, FaEyeSlash, FaUpload, FaEdit, FaCheck, FaTimes } from "react-icons/fa";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const MAX_CAPTION_LENGTH = 100;

const CATEGORIES = [
  "Blouse",
  "Bridal",
  "Kurti",
  "Salwar Suit",
  "Lehenga",
  "Saree",
  "Gown",
  "Other",
];

const AdminGallery = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState("Blouse");

  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({ caption: "", category: "Other" });

  const fetchImages = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/gallery/admin/all");
      setImages(res.data);
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("Failed to load gallery:", error);
      }
      toast.error("Failed to load gallery");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const validateImageFile = (selected) => {
    if (!ALLOWED_IMAGE_TYPES.includes(selected.type)) {
      return "Only JPG, PNG, and WebP images are allowed";
    }
    if (selected.size > MAX_IMAGE_SIZE) {
      return "Image must be under 2MB";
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
      toast.error("Please select an image");
      return;
    }

    const fileError = validateImageFile(file);
    if (fileError) {
      toast.error(fileError);
      return;
    }

    if (caption.trim().length > MAX_CAPTION_LENGTH) {
      toast.error(`Caption must be ${MAX_CAPTION_LENGTH} characters or fewer`);
      return;
    }

    const formData = new FormData();
    formData.append("image", file);
    formData.append("caption", caption.trim());
    formData.append("category", category);

    try {
      setUploading(true);
      await api.post("/api/gallery/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Image uploaded to gallery!");
      setFile(null);
      setPreview("");
      setCaption("");
      fetchImages();
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("Gallery upload failed:", error);
      }
      toast.error(error.response?.data?.message || error.response?.data?.error || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      const res = await api.patch(`/api/gallery/${id}/toggle`);
      toast.success(res.data.message);
      setImages((prev) =>
        prev.map((img) => (img._id === id ? res.data.gallery : img))
      );
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("Failed to update gallery visibility:", error);
      }
      toast.error("Failed to update visibility");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this image permanently?")) return;
    try {
      await api.delete(`/api/gallery/${id}`);
      toast.success("Image deleted");
      setImages((prev) => prev.filter((img) => img._id !== id));
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("Failed to delete gallery image:", error);
      }
      toast.error("Failed to delete image");
    }
  };

  const startEdit = (img) => {
    setEditingId(img._id);
    setEditData({ caption: img.caption || "", category: img.category || "Other" });
  };

  const saveEdit = async (id) => {
    if (editData.caption.trim().length > MAX_CAPTION_LENGTH) {
      toast.error(`Caption must be ${MAX_CAPTION_LENGTH} characters or fewer`);
      return;
    }

    try {
      const res = await api.put(`/api/gallery/${id}`, {
        ...editData,
        caption: editData.caption.trim(),
      });
      toast.success("Updated");
      setImages((prev) =>
        prev.map((img) => (img._id === id ? res.data.gallery : img))
      );
      setEditingId(null);
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("Failed to update gallery image:", error);
      }
      toast.error("Failed to update");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Gallery Management</h2>
        <p className="text-sm text-gray-500">
          Upload photos (max 2MB) to showcase your tailoring work on the website.
        </p>
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4"
      >
        <h3 className="font-semibold text-slate-900">Upload New Photo</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Image File (JPG/PNG/WebP, max 2MB)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
            />
            {preview && (
              <img
                src={preview}
                alt="Preview"
                className="mt-3 w-28 h-28 object-cover rounded-lg border"
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Caption
            </label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="e.g. Bridal Lehenga Blouse"
              maxLength={MAX_CAPTION_LENGTH}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-amber-500 text-slate-900 font-semibold rounded-lg hover:bg-amber-400 transition-all disabled:opacity-50"
        >
          <FaUpload />
          {uploading ? "Uploading..." : "Upload Photo"}
        </button>
      </form>

      {/* Gallery Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : images.length === 0 ? (
        <div className="bg-white p-12 rounded-xl text-center text-gray-500 border border-gray-100">
          No gallery images uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {images.map((img) => (
            <div
              key={img._id}
              className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 flex flex-col"
            >
              <div className="relative aspect-square bg-gray-100">
                <img
                  src={img.imageUrl}
                  alt={img.caption || "Gallery"}
                  className={`w-full h-full object-cover ${!img.isActive ? "opacity-40" : ""}`}
                />
                <span
                  className={`absolute top-2 left-2 px-2.5 py-1 rounded-full text-xs font-semibold ${
                    img.isActive
                      ? "bg-emerald-500 text-white"
                      : "bg-gray-700 text-white"
                  }`}
                >
                  {img.isActive ? "Visible" : "Hidden"}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                {editingId === img._id ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editData.caption}
                      onChange={(e) =>
                        setEditData({ ...editData, caption: e.target.value })
                      }
                      placeholder="Caption"
                      maxLength={MAX_CAPTION_LENGTH}
                      className="w-full px-3 py-1.5 text-sm border rounded-md"
                    />
                    <select
                      value={editData.category}
                      onChange={(e) =>
                        setEditData({ ...editData, category: e.target.value })
                      }
                      className="w-full px-3 py-1.5 text-sm border rounded-md"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-2">
                      <button
                        onClick={() => saveEdit(img._id)}
                        className="flex-1 py-1.5 bg-emerald-500 text-white rounded text-xs font-medium flex items-center justify-center gap-1"
                      >
                        <FaCheck /> Save
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="flex-1 py-1.5 bg-gray-200 text-gray-700 rounded text-xs font-medium flex items-center justify-center gap-1"
                      >
                        <FaTimes /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="font-medium text-slate-900 text-sm truncate">
                      {img.caption || "No caption"}
                    </p>
                    <span className="text-xs text-amber-600 font-medium">
                      {img.category}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <button
                    onClick={() => handleToggle(img._id)}
                    className="text-xs font-medium text-gray-600 hover:text-slate-900 flex items-center gap-1"
                  >
                    {img.isActive ? <FaEyeSlash /> : <FaEye />}
                    {img.isActive ? "Hide" : "Show"}
                  </button>
                  <button
                    onClick={() => startEdit(img)}
                    className="text-xs font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    <FaEdit /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(img._id)}
                    className="text-xs font-medium text-red-600 hover:text-red-800 flex items-center gap-1"
                  >
                    <FaTrash /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminGallery;
