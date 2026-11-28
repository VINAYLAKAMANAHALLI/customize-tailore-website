import React from "react";
import { Link } from "react-router-dom";
import { GiSewingNeedle } from "react-icons/gi";
import {
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaClock,
  FaWhatsapp,
} from "react-icons/fa";
import { useSettings } from "../context/SettingsContext";

const Footer = () => {
  const { settings } = useSettings();

  const cleanPhone = (settings.phone || "").replace(/\s+/g, "");
  const cleanWhatsapp = (settings.whatsapp || settings.phone || "").replace(/\D/g, "");

  return (
    <footer className="bg-slate-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <GiSewingNeedle className="text-amber-400 text-2xl" />
              <span className="text-white text-xl font-bold">
                {settings.shopName || "Omkar Ladies Tailors"}
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              {settings.tagline ||
                "Exclusive Ladies Custom Stitching & Bridal Wear. Crafting perfect fits for designer blouses, kurtis, salwar suits, and bridal ensembles."}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2">
              {[
                { name: "Home", path: "/" },
                { name: "About Us", path: "/about" },
                { name: "Gallery", path: "/gallery" },
                { name: "Reviews", path: "/reviews" },
                { name: "Track Order", path: "/track-order" },
                { name: "Contact", path: "/contact" },
              ].map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-gray-400 hover:text-amber-400 transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-4">
              Contact Us
            </h3>
            <ul className="space-y-3">
              {settings.address && (
                <li className="flex items-start gap-3 text-sm">
                  <FaMapMarkerAlt className="text-amber-400 shrink-0 mt-1" />
                  <span>{settings.address}</span>
                </li>
              )}
              {settings.phone && (
                <li className="flex items-center gap-3 text-sm">
                  <FaPhone className="text-amber-400 shrink-0" />
                  <a
                    href={`tel:${cleanPhone}`}
                    className="hover:text-amber-400 transition-colors"
                  >
                    {settings.phone}
                  </a>
                </li>
              )}
              {cleanWhatsapp && (
                <li className="flex items-center gap-3 text-sm">
                  <FaWhatsapp className="text-amber-400 shrink-0" />
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-amber-400 transition-colors"
                  >
                    WhatsApp Chat ({settings.whatsapp || settings.phone})
                  </a>
                </li>
              )}
              {settings.email && (
                <li className="flex items-center gap-3 text-sm">
                  <FaEnvelope className="text-amber-400 shrink-0" />
                  <a
                    href={`mailto:${settings.email}`}
                    className="hover:text-amber-400 transition-colors"
                  >
                    {settings.email}
                  </a>
                </li>
              )}
              {settings.workingHours && (
                <li className="flex items-center gap-3 text-sm">
                  <FaClock className="text-amber-400 shrink-0" />
                  <span>{settings.workingHours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800 mt-10 pt-6 text-center">
          <p className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()}{" "}
            {settings.shopName || "Omkar Ladies Tailors"}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
