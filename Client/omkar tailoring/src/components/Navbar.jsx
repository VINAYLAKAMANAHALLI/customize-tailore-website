import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { HiMenu, HiX } from "react-icons/hi";
import { GiSewingNeedle } from "react-icons/gi";
import { FaPhoneAlt, FaWhatsapp, FaClock } from "react-icons/fa";
import { useSettings } from "../context/SettingsContext";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { settings } = useSettings();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about" },
    { name: "Gallery", path: "/gallery" },
    { name: "Reviews", path: "/reviews" },
    { name: "Track Order", path: "/track-order" },
    { name: "Contact", path: "/contact" },
  ];

  const isActive = (path) => location.pathname === path;
  const whatsappClean = (settings.whatsapp || settings.phone || "").replace(/\D/g, "");

  return (
    <header className="sticky top-0 z-50">
      {/* Top Boutique Bar */}
      <div className="bg-primary text-ivory text-xs py-2 px-4 hidden sm:block">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-gold-soft">
              <FaClock className="text-[11px]" />
              {settings.workingHours}
            </span>
            <span className="hidden md:inline text-white/80">
              • Exclusive Ladies Custom Stitching & Bridal Boutique
            </span>
          </div>
          <div className="flex items-center gap-4">
            {settings.phone && (
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex items-center gap-1.5 hover:text-gold-soft transition-colors font-medium"
              >
                <FaPhoneAlt className="text-[10px]" />
                {settings.phone}
              </a>
            )}
            {whatsappClean && (
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-emerald-200 hover:text-emerald-100 transition-colors font-medium"
              >
                <FaWhatsapp className="text-sm" />
                WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main Glassmorphic Light Navbar */}
      <nav className="bg-ivory/95 backdrop-blur-md border-b border-border-theme shadow-sm">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 md:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                <GiSewingNeedle className="text-gold-soft text-xl md:text-2xl" />
              </div>
              <div className="leading-tight">
                <span className="font-display text-ink text-xl md:text-2xl font-bold tracking-wide block">
                  Omkar <span className="text-primary">Tailors</span>
                </span>
                <span className="text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-gold font-semibold block">
                  Ladies Atelier
                </span>
              </div>
            </Link>

            {/* Desktop & Laptop Nav Links */}
            <div className="hidden lg:flex items-center gap-1 xl:gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`px-3.5 xl:px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    isActive(link.path)
                      ? "bg-primary text-white shadow-sm"
                      : "text-body hover:text-primary hover:bg-blush"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/admin/login"
                className="ml-3 px-5 py-2.5 btn-gold text-sm shadow-sm"
              >
                Admin
              </Link>
            </div>

            {/* Mobile & Tablet Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 rounded-lg text-primary hover:bg-blush transition-colors"
            >
              {isOpen ? <HiX size={26} /> : <HiMenu size={26} />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Drawer */}
        {isOpen && (
          <div className="lg:hidden bg-ivory border-t border-border-theme shadow-lg animate-fade-up">
            <div className="px-4 py-4 space-y-1.5">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`block px-4 py-2.5 rounded-xl text-base font-medium transition-all ${
                    isActive(link.path)
                      ? "bg-primary text-white"
                      : "text-body hover:text-primary hover:bg-blush"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <div className="pt-2 flex flex-col sm:flex-row gap-2">
                {settings.phone && (
                  <a
                    href={`tel:${settings.phone}`}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-primary/30 text-primary font-semibold text-sm"
                  >
                    <FaPhoneAlt size={12} /> Call Shop
                  </a>
                )}
                <Link
                  to="/admin/login"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 px-4 py-2.5 btn-gold text-sm text-center"
                >
                  Admin Login
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
