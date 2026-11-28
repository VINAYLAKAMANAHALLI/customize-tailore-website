import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { adminApis } from "../../api/apiService";
import { FaCheckDouble, FaTrash, FaPhone } from "react-icons/fa";
import Pagination from "../common/Pagination";
import SkeletonLoader from "../common/SkeletonLoader";

const AdminInquiries = () => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const fetchInquiries = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApis.getAllInquiries({ page, limit });
      const payload = res.data;

      if (Array.isArray(payload)) {
        setInquiries(payload);
        setPagination({
          page: 1,
          limit,
          total: payload.length,
          totalPages: 1,
        });
      } else {
        const list = Array.isArray(payload?.data) ? payload.data : [];
        setInquiries(list);
        setPagination(
          payload?.pagination || {
            page,
            limit,
            total: list.length,
            totalPages: Math.max(1, Math.ceil(list.length / limit)),
          }
        );
      }
    } catch (error) {
      toast.error("Failed to load inquiries");
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const handleLimitChange = useCallback((nextLimit) => {
    setLimit(nextLimit);
    setPage(1);
  }, []);

  const handleMarkRead = useCallback(async (id) => {
    try {
      const res = await adminApis.markInquiryRead(id);
      toast.success("Marked as read");
      setInquiries((prev) =>
        prev.map((item) => (item._id === id ? res.data.contact : item))
      );
    } catch (error) {
      toast.error("Failed to mark as read");
    }
  }, []);

  const handleDelete = useCallback(
    async (id) => {
      if (!window.confirm("Delete this inquiry?")) return;
      try {
        await adminApis.deleteInquiry(id);
        toast.success("Inquiry deleted");
        if (inquiries.length === 1 && page > 1) {
          setPage((p) => p - 1);
        } else {
          await fetchInquiries();
        }
      } catch (error) {
        toast.error("Failed to delete inquiry");
      }
    },
    [fetchInquiries, inquiries.length, page]
  );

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
        <SkeletonLoader type="cards" rows={4} />
      ) : inquiries.length === 0 ? (
        <div className="bg-white p-12 rounded-xl text-center text-gray-500 border border-gray-100">
          No inquiries yet.
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {inquiries.map((item, index) => (
              <div
                key={item._id}
                className={`bg-white rounded-xl p-5 shadow-sm border transition-all ${
                  item.isRead
                    ? "border-gray-100"
                    : "border-amber-300 bg-amber-50/30"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md">
                        #{(page - 1) * limit + index + 1}
                      </span>
                      <h4 className="font-semibold text-slate-900">
                        {item.name}
                      </h4>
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

          <Pagination
            page={pagination.page || page}
            limit={pagination.limit || limit}
            total={pagination.total ?? inquiries.length}
            totalPages={pagination.totalPages || 1}
            onPageChange={setPage}
            onLimitChange={handleLimitChange}
          />
        </>
      )}
    </div>
  );
};

export default AdminInquiries;
