import React from "react";
import { Link } from "react-router-dom";
import { GiSewingNeedle } from "react-icons/gi";
import {
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaInstagram,
  FaFacebook,
  FaWhatsapp,
} from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <GiSewingNeedle className="text-amber-400 text-2xl" />
              <span className="text-white text-xl font-bold">
                Omkar <span className="text-amber-400">Tailors</span>
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Crafting perfect fits with tradition and style. Your trusted
              tailoring partner for all occasions — from everyday wear to
              bridal collections.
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
              <li className="flex items-center gap-3 text-sm">
                <FaMapMarkerAlt className="text-amber-400 shrink-0" />
                <span>Vinay Nagar, Bangalore, Karnataka</span>
              </li>
              <li className="flex items-center gap-3 text-sm">
                <FaPhone className="text-amber-400 shrink-0" />
                <a href="tel:+919876543210" className="hover:text-amber-400 transition-colors">
                  +91 98765 43210
                </a>
              </li>
              <li className="flex items-center gap-3 text-sm">
                <FaEnvelope className="text-amber-400 shrink-0" />
                <a href="mailto:info@omkartailors.com" className="hover:text-amber-400 transition-colors">
                  info@omkartailors.com
                </a>
              </li>
            </ul>

            {/* Social Links */}
            <div className="flex gap-4 mt-4">
              <a href="#" className="text-gray-400 hover:text-amber-400 transition-colors text-xl">
                <FaInstagram />
              </a>
              <a href="#" className="text-gray-400 hover:text-amber-400 transition-colors text-xl">
                <FaFacebook />
              </a>
              <a href="#" className="text-gray-400 hover:text-amber-400 transition-colors text-xl">
                <FaWhatsapp />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800 mt-10 pt-6 text-center">
          <p className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} Omkar Tailors. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
