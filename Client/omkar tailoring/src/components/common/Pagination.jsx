import React, { useMemo } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const Pagination = ({
  page = 1,
  limit = 10,
  total = 0,
  totalPages = 1,
  onPageChange,
  onLimitChange,
  limitOptions = [10, 20, 50],
}) => {
  const safeTotalPages = Math.max(1, totalPages || 1);

  const pages = useMemo(() => {
    const list = [];
    const start = Math.max(1, page - 2);
    const end = Math.min(safeTotalPages, page + 2);
    for (let i = start; i <= end; i += 1) {
      list.push(i);
    }
    return list;
  }, [page, safeTotalPages]);

  if (total === 0) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white px-4 py-3 rounded-2xl border border-border-theme shadow-sm text-sm">
      <div className="flex items-center gap-3 text-muted text-xs sm:text-sm">
        <span>
          Showing <strong className="text-ink">{from}</strong>–
          <strong className="text-ink">{to}</strong> of{" "}
          <strong className="text-ink">{total}</strong>
        </span>

        {onLimitChange && (
          <select
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            aria-label="Rows per page"
            className="px-2.5 py-1 rounded-lg border border-border-strong bg-ivory text-xs font-medium text-ink outline-none focus:ring-2 focus:ring-primary"
          >
            {limitOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt} / page
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="px-2.5 py-1.5 rounded-lg border border-border-strong text-body hover:bg-blush disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-xs font-medium"
        >
          <FaChevronLeft size={10} /> Prev
        </button>

        {pages[0] > 1 && (
          <>
            <button
              type="button"
              onClick={() => onPageChange(1)}
              className="px-3 py-1.5 rounded-lg border border-border-strong text-body hover:bg-blush text-xs font-medium"
            >
              1
            </button>
            {pages[0] > 2 && <span className="px-1 text-subtle">…</span>}
          </>
        )}

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              p === page
                ? "bg-primary text-white shadow-sm"
                : "border border-border-strong text-body hover:bg-blush"
            }`}
          >
            {p}
          </button>
        ))}

        {pages[pages.length - 1] < safeTotalPages && (
          <>
            {pages[pages.length - 1] < safeTotalPages - 1 && (
              <span className="px-1 text-subtle">…</span>
            )}
            <button
              type="button"
              onClick={() => onPageChange(safeTotalPages)}
              className="px-3 py-1.5 rounded-lg border border-border-strong text-body hover:bg-blush text-xs font-medium"
            >
              {safeTotalPages}
            </button>
          </>
        )}

        <button
          type="button"
          disabled={page >= safeTotalPages}
          onClick={() => onPageChange(page + 1)}
          className="px-2.5 py-1.5 rounded-lg border border-border-strong text-body hover:bg-blush disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-xs font-medium"
        >
          Next <FaChevronRight size={10} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
