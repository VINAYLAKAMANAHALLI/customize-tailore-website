import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { FaCheckDouble, FaTrash, FaPhone } from "react-icons/fa";

const AdminInquiries = () => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchInquiries = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/contact/admin/all");
      setInquiries(res.data);
    } catch (error) {
      toast.error("Failed to load inquiries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      const res = await api.patch(`/api/contact/${id}/read`);
      toast.success("Marked as read");
      setInquiries((prev) =>
        prev.map((item) => (item._id === id ? res.data.contact : item))
      );
    } catch (error) {
      toast.error("Failed to mark as read");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this inquiry?")) return;
    try {
      await api.delete(`/api/contact/${id}`);
      toast.success("Inquiry deleted");
      setInquiries((prev) => prev.filter((item) => item._id !== id));
    } catch (error) {
      toast.error("Failed to delete inquiry");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Customer Inquiries
        </h2>
        <p className="text-sm text-gray-500">
          Messages submitted through the Contact Us page.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : inquiries.length === 0 ? (
        <div className="bg-white p-12 rounded-xl text-center text-gray-500 border border-gray-100">
          No inquiries yet.
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.map((item) => (
            <div
              key={item._id}
              className={`bg-white rounded-xl p-5 shadow-sm border transition-all ${
                item.isRead ? "border-gray-100" : "border-amber-300 bg-amber-50/30"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-slate-900">{item.name}</h4>
                    {!item.isRead && (
                      <span className="px-2 py-0.5 bg-amber-500 text-slate-900 text-xs font-semibold rounded-full">
                        New
                      </span>
                    )}
                  </div>
                  <a
                    href={`tel:${item.phone}`}
                    className="inline-flex items-center gap-1.5 text-xs text-amber-600 hover:underline mt-0.5"
                  >
                    <FaPhone size={10} /> {item.phone}
                  </a>
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(item.createdAt).toLocaleString("en-IN")}
                </span>
              </div>

              <p className="text-gray-700 text-sm mb-4 whitespace-pre-line">
                {item.message}
              </p>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                {!item.isRead && (
                  <button
                    onClick={() => handleMarkRead(item._id)}
                    className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-medium flex items-center gap-1"
                  >
                    <FaCheckDouble /> Mark Read
                  </button>
                )}
                <button
                  onClick={() => handleDelete(item._id)}
                  className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-medium flex items-center gap-1"
                >
                  <FaTrash /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminInquiries;
