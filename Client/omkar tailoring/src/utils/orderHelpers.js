export const formatCreatedDateTime = (dateValue) => {
  if (!dateValue) return "—";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export const getDeliveryMeta = (deliveryDate, status) => {
  if (!deliveryDate) {
    return {
      dateStr: "—",
      badgeText: "",
      badgeClass: "",
      isOverdue: false,
      isDueToday: false,
    };
  }

  const target = new Date(deliveryDate);
  if (Number.isNaN(target.getTime())) {
    return {
      dateStr: "—",
      badgeText: "",
      badgeClass: "",
      isOverdue: false,
      isDueToday: false,
    };
  }

  const dateStr = target.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  if (status === "Delivered") {
    return {
      dateStr,
      badgeText: "Completed",
      badgeClass: "bg-emerald-100 text-emerald-700",
      isOverdue: false,
      isDueToday: false,
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(target);
  due.setHours(0, 0, 0, 0);

  const diffDays = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      dateStr,
      badgeText: `Overdue ${overdueDays}d`,
      badgeClass: "bg-red-100 text-red-700",
      isOverdue: true,
      isDueToday: false,
    };
  }

  if (diffDays === 0) {
    return {
      dateStr,
      badgeText: "Due Today",
      badgeClass: "bg-amber-100 text-amber-800",
      isOverdue: false,
      isDueToday: true,
    };
  }

  if (diffDays === 1) {
    return {
      dateStr,
      badgeText: "1 day left",
      badgeClass: "bg-amber-50 text-amber-700 border border-amber-200",
      isOverdue: false,
      isDueToday: false,
    };
  }

  return {
    dateStr,
    badgeText: `${diffDays} days left`,
    badgeClass: "bg-slate-100 text-slate-700",
    isOverdue: false,
    isDueToday: false,
  };
};

export const getRowHighlightClass = (status, balance, deliveryMeta) => {
  const unpaid = Number(balance) > 0;
  if (status === "Ready" && unpaid) {
    return "bg-amber-50/75 hover:bg-amber-100/70 border-l-4 border-l-amber-500";
  }
  if (status === "Delivered" && unpaid) {
    return "bg-rose-50/75 hover:bg-rose-100/60 border-l-4 border-l-rose-500";
  }
  if (deliveryMeta?.isOverdue && status !== "Delivered") {
    return "bg-red-50/60 hover:bg-red-100/50 border-l-4 border-l-red-500";
  }
  return "hover:bg-gray-50";
};
