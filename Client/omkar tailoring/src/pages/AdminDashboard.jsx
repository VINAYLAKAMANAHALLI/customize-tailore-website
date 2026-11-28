import React, { Suspense, lazy, useState } from "react";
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
  FaPalette,
  FaCog,
  FaSignOutAlt,
  FaExternalLinkAlt,
  FaBars,
  FaTimes,
} from "react-icons/fa";
import LoadingSpinner from "../components/common/LoadingSpinner";

const AdminOverview = lazy(() => import("../components/admin/AdminOverview"));
const AdminGallery = lazy(() => import("../components/admin/AdminGallery"));
const AdminBanners = lazy(() => import("../components/admin/AdminBanners"));
const AdminReviews = lazy(() => import("../components/admin/AdminReviews"));
const AdminInquiries = lazy(() => import("../components/admin/AdminInquiries"));
const AdminCustomers = lazy(() => import("../components/admin/AdminCustomers"));
const AdminOrders = lazy(() => import("../components/admin/AdminOrders"));
const AdminEmbroidery = lazy(() => import("../components/admin/AdminEmbroidery"));
const AdminSettings = lazy(() => import("../components/admin/AdminSettings"));

const TABS = [
  { id: "overview", label: "Overview", icon: <FaChartPie /> },
  { id: "orders", label: "Orders", icon: <FaShoppingBag /> },
  { id: "embroidery", label: "Embroidery & Aari", icon: <FaPalette /> },
  { id: "customers", label: "Customers", icon: <FaUsers /> },
  { id: "gallery", label: "Gallery", icon: <FaImages /> },
  { id: "banners", label: "Banners", icon: <FaPhotoVideo /> },
  { id: "reviews", label: "Reviews", icon: <FaStar /> },
  { id: "inquiries", label: "Inquiries", icon: <FaEnvelope /> },
  { id: "settings", label: "Shop Settings", icon: <FaCog /> },
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const admin = JSON.parse(localStorage.getItem("admin") || "{}");
  const activeTabMeta = TABS.find((t) => t.id === activeTab) || TABS[0];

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
      case "embroidery":
        return <AdminEmbroidery />;
      case "settings":
        return <AdminSettings />;
      default:
        return <AdminOverview onNavigate={handleTabSelect} />;
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-ink/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Rich Burgundy Boutique Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-68 bg-gradient-to-b from-primary to-primary-dark text-white flex flex-col shadow-2xl transform transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/15 border border-gold-soft/40 flex items-center justify-center">
              <GiSewingNeedle className="text-gold-soft text-xl" />
            </div>
            <div>
              <span className="font-display font-bold text-xl block leading-none">
                Omkar <span className="text-gold-soft">Atelier</span>
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-rose-200/80">
                Admin Studio
              </span>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-rose-200 hover:text-white"
            aria-label="Close Sidebar"
          >
            <FaTimes />
          </button>
        </div>

        <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabSelect(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-white text-primary font-semibold shadow-md"
                    : "text-rose-100/90 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className={active ? "text-primary" : "text-gold-soft"}>
                  {tab.icon}
                </span>
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2 bg-black/10">
          <div className="px-3 py-1.5 rounded-lg bg-white/10 text-xs text-rose-100 truncate">
            {admin.email || "Admin"}
          </div>
          <Link
            to="/"
            className="w-full flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-rose-100 hover:bg-white/10 hover:text-white transition-all"
          >
            <FaExternalLinkAlt size={11} /> View Public Website
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-amber-200 hover:bg-red-500/20 hover:text-white transition-all"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop & Mobile Top Header */}
        <header className="bg-white/90 backdrop-blur-md border-b border-border-theme px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-primary p-1.5 rounded-lg hover:bg-blush"
              aria-label="Open Menu"
            >
              <FaBars size={20} />
            </button>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-ink leading-none">
                {activeTabMeta.label}
              </h1>
              <p className="text-[11px] text-subtle hidden sm:block mt-0.5">
                {new Date().toLocaleDateString("en-IN", {
                  weekday: "long",
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blush text-primary text-xs font-semibold hover:bg-blush-deep transition-all"
            >
              <FaExternalLinkAlt size={10} /> Website
            </Link>
            <button
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-full border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-all"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl 2xl:max-w-[1440px] w-full mx-auto">
          <Suspense fallback={<LoadingSpinner message="Loading panel..." />}>
            {renderContent()}
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
