import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { GiSewingNeedle } from "react-icons/gi";
import { FaEye, FaEyeSlash, FaArrowLeft } from "react-icons/fa";
import { adminApis } from "../api/apiService";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const AdminLogin = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("token")) {
      navigate("/admin/dashboard", { replace: true });
    }
  }, [navigate]);

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const nextErrors = {};
    const trimmedEmail = form.email.trim();

    if (!trimmedEmail) {
      nextErrors.email = "Email is required";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address";
    }

    if (!form.password.trim()) {
      nextErrors.password = "Password is required";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0 ? null : Object.values(nextErrors)[0];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const firstError = validateForm();
    if (firstError) {
      toast.error(firstError);
      return;
    }

    try {
      setLoading(true);
      const res = await adminApis.login({
        email: form.email.trim(),
        password: form.password,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("admin", JSON.stringify(res.data.admin));

      toast.success("Welcome back to Omkar Atelier!");
      navigate("/admin/dashboard");
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("Admin login error:", error);
      }
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-ivory via-blush to-blush-deep flex items-center justify-center px-4 py-10 relative overflow-hidden">
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-gold/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative animate-fade-up">
        <div className="text-center mb-7">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center mx-auto mb-3 shadow-lg">
            <GiSewingNeedle className="text-gold-soft text-3xl" />
          </div>
          <h1 className="font-display text-3xl font-bold text-ink">
            Omkar <span className="text-primary">Tailors</span>
          </h1>
          <p className="text-xs uppercase tracking-[0.2em] text-gold font-semibold mt-1">
            Boutique Admin Studio
          </p>
        </div>

        <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl shadow-primary/10 border border-border-theme p-7 sm:p-9">
          <h2 className="font-display text-2xl font-bold text-ink mb-1 text-center">
            Admin Sign In
          </h2>
          <p className="text-xs text-muted text-center mb-6">
            Manage orders, embroidery, measurements & gallery
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-body mb-1">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="admin@example.com"
                className={`input-theme ${errors.email ? "border-red-500" : ""}`}
              />
              {errors.email && (
                <p className="text-xs text-red-600 mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-body mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className={`input-theme pr-12 ${errors.password ? "border-red-500" : ""}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-subtle hover:text-ink"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-600 mt-1">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 btn-primary rounded-xl disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                "Sign In to Dashboard"
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-border-theme text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark transition-colors"
            >
              <FaArrowLeft size={10} /> Back to Public Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
