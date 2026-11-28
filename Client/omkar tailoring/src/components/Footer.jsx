import React from "react";
import { Link } from "react-router-dom";
import { GiSewingNeedle } from "react-icons/gi";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaWhatsapp,
  FaClock,
} from "react-icons/fa";
import { useSettings } from "../context/SettingsContext";

const Footer = () => {
  const { settings } = useSettings();
  const whatsappClean = (settings.whatsapp || settings.phone || "").replace(/\D/g, "");

  return (
    <footer className="bg-[#F6ECE6] text-[#3B2C33] border-t border-[#E6D4CA]">
      <div className="stitch-border w-full opacity-70" />
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-[#6B1D3A] flex items-center justify-center">
                <GiSewingNeedle className="text-[#F4D58D] text-xl" />
              </div>
              <div>
                <span className="font-display text-[#241B20] text-2xl font-bold block leading-none">
                  {settings.shopName || "Omkar Ladies Tailors"}
                </span>
                <span className="text-[11px] uppercase tracking-[0.18em] text-[#A67C2E] font-semibold">
                  Bespoke Ladies Boutique
                </span>
              </div>
            </div>
            <p className="text-[#5E4B56] text-sm leading-relaxed max-w-md mb-5">
              {settings.tagline ||
                "Exclusive Ladies Custom Stitching & Bridal Wear — crafted with heritage precision, comfortable silhouettes, and timeless elegance."}
            </p>
            <div className="flex flex-wrap gap-3">
              {settings.phone && (
                <a
                  href={`tel:${settings.phone}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E6D4CA] text-xs font-semibold text-[#6B1D3A] hover:bg-[#6B1D3A] hover:text-white transition-all shadow-sm"
                >
                  <FaPhoneAlt size={11} /> Call Now
                </a>
              )}
              {whatsappClean && (
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-all shadow-sm"
                >
                  <FaWhatsapp size={14} /> WhatsApp Chat
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-[#241B20] font-bold text-xl mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { name: "Home", path: "/" },
                { name: "About Our Team", path: "/about" },
                { name: "Design Gallery", path: "/gallery" },
                { name: "Customer Reviews", path: "/reviews" },
                { name: "Track Your Order", path: "/track-order" },
                { name: "Visit & Contact", path: "/contact" },
              ].map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-[#5E4B56] hover:text-[#6B1D3A] hover:translate-x-1 inline-block transition-all"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-display text-[#241B20] font-bold text-xl mb-4">
              Visit Atelier
            </h3>
            <ul className="space-y-3 text-sm text-[#5E4B56]">
              <li className="flex items-start gap-3">
                <FaMapMarkerAlt className="text-[#6B1D3A] shrink-0 mt-1" />
                <span>{settings.address}</span>
              </li>
              {settings.phone && (
                <li className="flex items-center gap-3">
                  <FaPhoneAlt className="text-[#6B1D3A] shrink-0" />
                  <a
                    href={`tel:${settings.phone}`}
                    className="hover:text-[#6B1D3A] transition-colors font-medium"
                  >
                    {settings.phone}
                  </a>
                </li>
              )}
              {settings.email && (
                <li className="flex items-center gap-3">
                  <FaEnvelope className="text-[#6B1D3A] shrink-0" />
                  <a
                    href={`mailto:${settings.email}`}
                    className="hover:text-[#6B1D3A] transition-colors break-all"
                  >
                    {settings.email}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-3">
                <FaClock className="text-[#6B1D3A] shrink-0" />
                <span>{settings.workingHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#E6D4CA] mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#7A6671]">
          <p>
            &copy; {new Date().getFullYear()}{" "}
            {settings.shopName || "Omkar Ladies Tailors"}. All rights reserved.
          </p>
          <p>Crafted exclusively for Ladies Custom Tailoring & Bridal Couture</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
