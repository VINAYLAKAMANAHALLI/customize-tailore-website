import React, { useCallback, useEffect, useMemo, useState } from "react";
import { adminApis } from "../../api/apiService";
import { useSettings } from "../../context/SettingsContext";
import {
  FaShoppingBag,
  FaRupeeSign,
  FaStar,
  FaEnvelopeOpenText,
  FaImages,
  FaUsers,
  FaPlus,
  FaPalette,
  FaBullseye,
  FaTrophy,
} from "react-icons/fa";
import SkeletonLoader from "../common/SkeletonLoader";

const extractCount = (payload) => {
  if (Array.isArray(payload)) return payload.length;
  if (typeof payload?.pagination?.total === "number") return payload.pagination.total;
  if (Array.isArray(payload?.data)) return payload.data.length;
  return 0;
};

const AdminOverview = ({ onNavigate }) => {
  const { settings } = useSettings();
  const [stats, setStats] = useState(null);
  const [counts, setCounts] = useState({
    pendingReviews: 0,
    unreadInquiries: 0,
    galleryCount: 0,
    customerCount: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchOverview = useCallback(async () => {
    try {
      setLoading(true);
      const [ordersRes, pendingRevRes, unreadRes, galleryRes, customersRes] =
        await Promise.all([
          adminApis.getOverviewStats(),
          adminApis.getPendingReviews(),
          adminApis.getUnreadInquiriesCount(),
          adminApis.getAllGallery(),
          adminApis.getAllCustomers({ page: 1, limit: 1 }),
        ]);

      setStats(ordersRes.data);
      setCounts({
        pendingReviews: extractCount(pendingRevRes.data),
        unreadInquiries: unreadRes.data?.unreadCount ?? 0,
        galleryCount: extractCount(galleryRes.data),
        customerCount: extractCount(customersRes.data),
      });
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("Error loading overview:", error);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const cards = useMemo(
    () => [
      {
        label: "Total Orders",
        value: stats?.totalOrders ?? 0,
        sub: `${stats?.pendingOrders ?? 0} Pending · ${stats?.inProgressOrders ?? 0} In Progress`,
        icon: <FaShoppingBag className="text-primary text-xl" />,
        bg: "bg-blush",
        tab: "orders",
      },
      {
        label: "Total Revenue",
        value: `₹${(stats?.totalRevenue ?? 0).toLocaleString("en-IN")}`,
        sub: `Collected: ₹${(stats?.totalCollected ?? 0).toLocaleString("en-IN")} · Due: ₹${(stats?.totalPending ?? 0).toLocaleString("en-IN")}`,
        icon: <FaRupeeSign className="text-emerald-700 text-xl" />,
        bg: "bg-emerald-50",
        tab: "orders",
      },
      {
        label: "Pending Reviews",
        value: counts.pendingReviews,
        sub: "Awaiting your approval",
        icon: <FaStar className="text-gold text-xl" />,
        bg: "bg-amber-50",
        tab: "reviews",
      },
      {
        label: "Unread Inquiries",
        value: counts.unreadInquiries,
        sub: "New customer messages",
        icon: <FaEnvelopeOpenText className="text-blue-600 text-xl" />,
        bg: "bg-blue-50",
        tab: "inquiries",
      },
      {
        label: "Gallery Photos",
        value: counts.galleryCount,
        sub: "Uploaded to Cloudinary",
        icon: <FaImages className="text-purple-600 text-xl" />,
        bg: "bg-purple-50",
        tab: "gallery",
      },
      {
        label: "Total Customers",
        value: counts.customerCount,
        sub: "Saved customer profiles",
        icon: <FaUsers className="text-indigo-600 text-xl" />,
        bg: "bg-indigo-50",
        tab: "customers",
      },
    ],
    [stats, counts]
  );

  const statusBreakdown = useMemo(
    () => [
      {
        label: "Pending",
        count: stats?.pendingOrders ?? 0,
        color: "bg-amber-50 text-amber-800 border-amber-200",
      },
      {
        label: "In Progress",
        count: stats?.inProgressOrders ?? 0,
        color: "bg-blue-50 text-blue-800 border-blue-200",
      },
      {
        label: "Ready",
        count: stats?.readyOrders ?? 0,
        color: "bg-purple-50 text-purple-800 border-purple-200",
      },
      {
        label: "Delivered",
        count: stats?.deliveredOrders ?? 0,
        color: "bg-emerald-50 text-emerald-800 border-emerald-200",
      },
    ],
    [stats]
  );

  const goalMetrics = useMemo(() => {
    const revTarget = Number(settings.monthlyRevenueTarget) || 0;
    const ordTarget = Number(settings.monthlyOrdersTarget) || 0;
    const currentRev = stats?.currentMonthRevenue ?? 0;
    const currentOrd = stats?.currentMonthOrders ?? 0;

    const revPct = revTarget > 0 ? Math.min(100, Math.round((currentRev / revTarget) * 100)) : 0;
    const ordPct = ordTarget > 0 ? Math.min(100, Math.round((currentOrd / ordTarget) * 100)) : 0;

    const now = new Date();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const daysRemaining = Math.max(1, daysInMonth - now.getDate() + 1);
    const revRemaining = Math.max(0, revTarget - currentRev);
    const dailyRunRate = Math.ceil(revRemaining / daysRemaining);
    const monthLabel = now.toLocaleString("en-IN", { month: "long", year: "numeric" });

    return {
      revTarget,
      ordTarget,
      currentRev,
      currentOrd,
      revPct,
      ordPct,
      revRemaining,
      ordRemaining: Math.max(0, ordTarget - currentOrd),
      dailyRunRate,
      daysRemaining,
      monthLabel,
    };
  }, [settings.monthlyRevenueTarget, settings.monthlyOrdersTarget, stats]);

  if (loading) {
    return <SkeletonLoader type="stats" />;
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Welcome Banner + Quick Actions */}
      <div className="bg-gradient-to-r from-primary to-primary-dark text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.2em] text-gold-soft font-semibold">
            Boutique Control Center
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            Welcome to Omkar Ladies Atelier
          </h2>
          <p className="text-xs sm:text-sm text-rose-100/90 mt-1">
            Quickly create stitching orders, embroidery designs, or manage measurements.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onNavigate("orders")}
            className="inline-flex items-center gap-1.5 px-4 py-2 btn-gold text-xs shadow-sm"
          >
            <FaPlus size={10} /> New Order
          </button>
          <button
            onClick={() => onNavigate("embroidery")}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white/15 hover:bg-white/25 text-white rounded-full text-xs font-semibold transition-all"
          >
            <FaPalette size={11} /> Embroidery & Aari
          </button>
          <button
            onClick={() => onNavigate("customers")}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white/15 hover:bg-white/25 text-white rounded-full text-xs font-semibold transition-all"
          >
            <FaUsers size={11} /> Customers
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => (
          <button
            key={card.label}
            onClick={() => onNavigate(card.tab)}
            className="card-3d text-left bg-white p-6 rounded-2xl shadow-sm border border-border-theme hover:border-primary/40 transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-muted">
                {card.label}
              </span>
              <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center`}>
                {card.icon}
              </div>
            </div>
            <p className="text-3xl font-bold text-ink mb-1">{card.value}</p>
            <p className="text-xs text-subtle">{card.sub}</p>
          </button>
        ))}
      </div>

      {/* Monthly Goals & Targets */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-border-theme space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-gold flex items-center justify-center">
              <FaBullseye size={18} />
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-ink">
                Monthly Goals &amp; Targets
              </h3>
              <p className="text-xs text-muted">
                {goalMetrics.monthLabel} · {goalMetrics.daysRemaining} day
                {goalMetrics.daysRemaining === 1 ? "" : "s"} left in month
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("settings")}
            className="text-xs font-semibold text-primary hover:underline"
          >
            Edit Targets &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Revenue Target */}
          <div className="p-4 rounded-xl bg-ivory/70 border border-border-theme space-y-2.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-ink">Revenue Goal</span>
              <span className="font-bold text-primary">{goalMetrics.revPct}%</span>
            </div>
            <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  goalMetrics.revPct >= 100 ? "bg-emerald-600" : "bg-primary"
                }`}
                style={{ width: `${goalMetrics.revPct}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              <span>
                <strong className="text-ink">
                  ₹{goalMetrics.currentRev.toLocaleString("en-IN")}
                </strong>{" "}
                / ₹{goalMetrics.revTarget.toLocaleString("en-IN")}
              </span>
              {goalMetrics.revPct >= 100 ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                  <FaTrophy /> Target Achieved!
                </span>
              ) : goalMetrics.revTarget > 0 ? (
                <span>
                  Need{" "}
                  <strong className="text-ink">
                    ₹{goalMetrics.dailyRunRate.toLocaleString("en-IN")}/day
                  </strong>{" "}
                  (₹{goalMetrics.revRemaining.toLocaleString("en-IN")} left)
                </span>
              ) : null}
            </div>
          </div>

          {/* Orders Target */}
          <div className="p-4 rounded-xl bg-ivory/70 border border-border-theme space-y-2.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-ink">Orders Goal (Tailoring + Aari)</span>
              <span className="font-bold text-emerald-700">{goalMetrics.ordPct}%</span>
            </div>
            <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                style={{ width: `${goalMetrics.ordPct}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              <span>
                <strong className="text-ink">{goalMetrics.currentOrd}</strong> /{" "}
                {goalMetrics.ordTarget} orders
              </span>
              {goalMetrics.ordPct >= 100 ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                  <FaTrophy /> Target Achieved!
                </span>
              ) : goalMetrics.ordTarget > 0 ? (
                <span>
                  <strong className="text-ink">{goalMetrics.ordRemaining}</strong>{" "}
                  more order{goalMetrics.ordRemaining === 1 ? "" : "s"} to go
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* Order Status Breakdown */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-border-theme">
        <h3 className="font-display text-xl font-bold text-ink mb-4">
          Order Status Breakdown
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {statusBreakdown.map((item) => (
            <div
              key={item.label}
              className={`p-4 rounded-xl border ${item.color} text-center`}
            >
              <p className="text-2xl font-bold">{item.count}</p>
              <p className="text-xs font-semibold mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
