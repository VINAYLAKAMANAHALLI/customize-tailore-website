import React from "react";
import { Link } from "react-router-dom";

const AdminDashboard = () => {
  const admin = JSON.parse(localStorage.getItem("admin") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    window.location.href = "/admin/login";
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Top Bar */}
      <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-lg font-bold">
          Omkar Tailors — <span className="text-amber-400">Admin Dashboard</span>
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-300 text-sm hidden sm:block">
            {admin.email}
          </span>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition-all"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Dashboard Content - Placeholder */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">
          Welcome, Admin! 👋
        </h2>

        <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 text-center">
          <p className="text-gray-500 text-lg mb-4">
            🚧 Full admin dashboard is coming soon!
          </p>
          <p className="text-gray-400 text-sm">
            Here you'll be able to manage gallery, banners, reviews, customers,
            and orders.
          </p>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-amber-500 hover:text-amber-600 font-medium transition-colors"
          >
            ← Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
