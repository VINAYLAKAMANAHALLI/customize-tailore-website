import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import {
  FaShoppingBag,
  FaRupeeSign,
  FaStar,
  FaEnvelopeOpenText,
  FaImages,
  FaUsers,
} from "react-icons/fa";

const AdminOverview = ({ onNavigate }) => {
  const [stats, setStats] = useState(null);
  const [counts, setCounts] = useState({
    pendingReviews: 0,
    unreadInquiries: 0,
    galleryCount: 0,
    customerCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const [ordersRes, pendingRevRes, unreadRes, galleryRes, customersRes] =
          await Promise.all([
            api.get("/api/orders/stats/overview"),
            api.get("/api/reviews/admin/pending"),
            api.get("/api/contact/admin/unread-count"),
            api.get("/api/gallery/admin/all"),
            api.get("/api/customers"),
          ]);

        setStats(ordersRes.data);
        setCounts({
          pendingReviews: pendingRevRes.data.length,
          unreadInquiries: unreadRes.data.unreadCount,
          galleryCount: galleryRes.data.length,
          customerCount: customersRes.data.length,
        });
      } catch (error) {
        console.error("Error loading overview:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const cards = [
    {
      label: "Total Orders",
      value: stats?.totalOrders ?? 0,
      sub: `${stats?.pendingOrders ?? 0} Pending · ${stats?.inProgressOrders ?? 0} In Progress`,
      icon: <FaShoppingBag className="text-amber-500 text-2xl" />,
      tab: "orders",
    },
    {
      label: "Total Revenue",
      value: `₹${(stats?.totalRevenue ?? 0).toLocaleString("en-IN")}`,
      sub: `Collected: ₹${(stats?.totalCollected ?? 0).toLocaleString("en-IN")} · Due: ₹${(stats?.totalPending ?? 0).toLocaleString("en-IN")}`,
      icon: <FaRupeeSign className="text-emerald-500 text-2xl" />,
      tab: "orders",
    },
    {
      label: "Pending Reviews",
      value: counts.pendingReviews,
      sub: "Awaiting your approval",
      icon: <FaStar className="text-yellow-500 text-2xl" />,
      tab: "reviews",
    },
    {
      label: "Unread Inquiries",
      value: counts.unreadInquiries,
      sub: "New customer messages",
      icon: <FaEnvelopeOpenText className="text-blue-500 text-2xl" />,
      tab: "inquiries",
    },
    {
      label: "Gallery Photos",
      value: counts.galleryCount,
      sub: "Uploaded to Cloudinary",
      icon: <FaImages className="text-purple-500 text-2xl" />,
      tab: "gallery",
    },
    {
      label: "Total Customers",
      value: counts.customerCount,
      sub: "Saved customer profiles",
      icon: <FaUsers className="text-indigo-500 text-2xl" />,
      tab: "customers",
    },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-6">
        Dashboard Overview
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => (
          <button
            key={card.label}
            onClick={() => onNavigate(card.tab)}
            className="text-left bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-amber-200 transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500">
                {card.label}
              </span>
              {card.icon}
            </div>
            <p className="text-3xl font-bold text-slate-900 mb-1">
              {card.value}
            </p>
            <p className="text-xs text-gray-400">{card.sub}</p>
          </button>
        ))}
      </div>

      {/* Order Status Breakdown */}
      <div className="mt-8 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">
          Order Status Breakdown
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Pending", count: stats?.pendingOrders ?? 0, color: "bg-yellow-50 text-yellow-700 border-yellow-200" },
            { label: "In Progress", count: stats?.inProgressOrders ?? 0, color: "bg-blue-50 text-blue-700 border-blue-200" },
            { label: "Ready", count: stats?.readyOrders ?? 0, color: "bg-purple-50 text-purple-700 border-purple-200" },
            { label: "Delivered", count: stats?.deliveredOrders ?? 0, color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
          ].map((item) => (
            <div
              key={item.label}
              className={`p-4 rounded-lg border ${item.color} text-center`}
            >
              <p className="text-2xl font-bold">{item.count}</p>
              <p className="text-xs font-medium mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
