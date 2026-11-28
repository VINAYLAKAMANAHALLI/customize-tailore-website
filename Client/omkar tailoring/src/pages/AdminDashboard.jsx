import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GiSewingNeedle } from "react-icons/gi";
import {
  FaChartPie,
  FaImages,
  FaPhotoVideo,
  FaStar,
  FaEnvelope,
  FaUsers,
  FaShoppingBag,
  FaCog,
  FaSignOutAlt,
  FaExternalLinkAlt,
  FaBars,
  FaTimes,
} from "react-icons/fa";

import AdminOverview from "../components/admin/AdminOverview";
import AdminGallery from "../components/admin/AdminGallery";
import AdminBanners from "../components/admin/AdminBanners";
import AdminReviews from "../components/admin/AdminReviews";
import AdminInquiries from "../components/admin/AdminInquiries";
import AdminCustomers from "../components/admin/AdminCustomers";
import AdminOrders from "../components/admin/AdminOrders";
import AdminSettings from "../components/admin/AdminSettings";

const TABS = [
  { id: "overview", label: "Overview", icon: <FaChartPie /> },
  { id: "gallery", label: "Gallery", icon: <FaImages /> },
  { id: "banners", label: "Banners", icon: <FaPhotoVideo /> },
  { id: "reviews", label: "Reviews", icon: <FaStar /> },
  { id: "inquiries", label: "Inquiries", icon: <FaEnvelope /> },
  { id: "customers", label: "Customers", icon: <FaUsers /> },
  { id: "orders", label: "Orders", icon: <FaShoppingBag /> },
  { id: "settings", label: "Shop Settings", icon: <FaCog /> },
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const admin = JSON.parse(localStorage.getItem("admin") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    navigate("/admin/login");
  };

  const handleTabSelect = (id) => {
    setActiveTab(id);
    setSidebarOpen(false);
  };

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return <AdminOverview onNavigate={handleTabSelect} />;
      case "gallery":
        return <AdminGallery />;
      case "banners":
        return <AdminBanners />;
      case "reviews":
        return <AdminReviews />;
      case "inquiries":
        return <AdminInquiries />;
      case "customers":
        return <AdminCustomers />;
      case "orders":
        return <AdminOrders />;
      case "settings":
        return <AdminSettings />;
      default:
        return <AdminOverview onNavigate={handleTabSelect} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col transform transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GiSewingNeedle className="text-amber-400 text-2xl" />
            <span className="font-bold text-lg">
              Omkar <span className="text-amber-400">Admin</span>
            </span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-400 hover:text-white"
          >
            <FaTimes />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabSelect(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-amber-500 text-slate-900 font-semibold"
                  : "text-gray-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <div className="px-2 py-1 text-xs text-gray-400 truncate">
            {admin.email || "Admin"}
          </div>
          <Link
            to="/"
            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm text-gray-300 hover:bg-slate-800 hover:text-white transition-all"
          >
            <FaExternalLinkAlt size={12} /> View Website
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Mobile Header */}
        <header className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-slate-900 p-1"
          >
            <FaBars size={22} />
          </button>
          <span className="font-bold text-slate-900 capitalize">
            {activeTab}
          </span>
          <button
            onClick={handleLogout}
            className="text-red-600 text-sm font-medium"
          >
            Logout
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
