import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { adminApis } from "../../api/apiService";
import { FaStar, FaCheck, FaTrash } from "react-icons/fa";
import Pagination from "../common/Pagination";
import SkeletonLoader from "../common/SkeletonLoader";

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all | pending | approved
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [counts, setCounts] = useState({
    all: 0,
    pending: 0,
    approved: 0,
  });

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApis.getAllReviews({
        page,
        limit,
        status: filter !== "all" ? filter : undefined,
      });
      const payload = res.data;

      if (Array.isArray(payload)) {
        const pending = payload.filter((r) => !r.isApproved).length;
        const approved = payload.length - pending;
        const filtered =
          filter === "pending"
            ? payload.filter((r) => !r.isApproved)
            : filter === "approved"
              ? payload.filter((r) => r.isApproved)
              : payload;

        setReviews(filtered);
        setPagination({
          page: 1,
          limit,
          total: filtered.length,
          totalPages: 1,
        });
        setCounts({
          all: payload.length,
          pending,
          approved,
        });
      } else {
        const list = Array.isArray(payload?.data) ? payload.data : [];
        const nextPagination = payload?.pagination || {
          page,
          limit,
          total: list.length,
          totalPages: Math.max(1, Math.ceil(list.length / limit)),
        };
        const allCount =
          payload?.counts?.all ??
          payload?.counts?.total ??
          nextPagination.total ??
          list.length;
        const pendingCount =
          payload?.counts?.pending ??
          list.filter((r) => !r.isApproved).length;
        const approvedCount =
          payload?.counts?.approved ?? Math.max(0, allCount - pendingCount);

        setReviews(list);
        setPagination(nextPagination);
        setCounts({
          all: allCount,
          pending: pendingCount,
          approved: approvedCount,
        });
      }
    } catch (error) {
      toast.error("Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }, [page, limit, filter]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleFilterChange = useCallback((nextFilter) => {
    setFilter(nextFilter);
    setPage(1);
  }, []);

  const handleLimitChange = useCallback((nextLimit) => {
    setLimit(nextLimit);
    setPage(1);
  }, []);

  const handleApprove = useCallback(
    async (id) => {
      try {
        await adminApis.approveReview(id);
        toast.success("Review approved and published!");
        await fetchReviews();
      } catch (error) {
        toast.error("Failed to approve review");
      }
    },
    [fetchReviews]
  );

  const handleDelete = useCallback(
    async (id) => {
      if (!window.confirm("Delete this review permanently?")) return;
      try {
        await adminApis.deleteReview(id);
        toast.success("Review deleted");
        if (reviews.length === 1 && page > 1) {
          setPage((p) => p - 1);
        } else {
          await fetchReviews();
        }
      } catch (error) {
        toast.error("Failed to delete review");
      }
    },
    [fetchReviews, page, reviews.length]
  );

  const filterTabs = useMemo(
    () => [
      { key: "all", label: `All (${counts.all})` },
      { key: "pending", label: `Pending (${counts.pending})` },
      { key: "approved", label: `Approved (${counts.approved})` },
    ],
    [counts]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Review Management
          </h2>
          <p className="text-sm text-gray-500">
            Approve customer reviews before they appear on the public website.
          </p>
        </div>

        <div className="flex gap-2">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => handleFilterChange(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === tab.key
                  ? "bg-amber-500 text-slate-900"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <SkeletonLoader type="cards" rows={4} />
      ) : reviews.length === 0 ? (
        <div className="bg-white p-12 rounded-xl text-center text-gray-500 border border-gray-100">
          No reviews in this view.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((review, index) => (
              <div
                key={review._id}
                className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-start gap-2.5">
                      <span className="text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md mt-0.5">
                        #{(page - 1) * limit + index + 1}
                      </span>
                      <div>
                        <h4 className="font-semibold text-slate-900">
                          {review.customerName}
                        </h4>
                        <p className="text-xs text-gray-400">{review.phone}</p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        review.isApproved
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {review.isApproved ? "Approved" : "Pending"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <FaStar
                        key={i}
                        size={14}
                        className={
                          i < review.rating ? "text-amber-400" : "text-gray-300"
                        }
                      />
                    ))}
                  </div>

                  <p className="text-gray-600 text-sm leading-relaxed">
                    "{review.reviewText}"
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <span className="text-xs text-gray-400">
                    {new Date(review.createdAt).toLocaleDateString("en-IN")}
                  </span>
                  <div className="flex gap-2">
                    {!review.isApproved && (
                      <button
                        onClick={() => handleApprove(review._id)}
                        className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-medium flex items-center gap-1"
                      >
                        <FaCheck /> Approve
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(review._id)}
                      className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-medium flex items-center gap-1"
                    >
                      <FaTrash /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            page={pagination.page || page}
            limit={pagination.limit || limit}
            total={pagination.total ?? reviews.length}
            totalPages={pagination.totalPages || 1}
            onPageChange={setPage}
            onLimitChange={handleLimitChange}
          />
        </>
      )}
    </div>
  );
};

export default AdminReviews;
