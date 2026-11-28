import React, { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaClock,
  FaWhatsapp,
  FaExternalLinkAlt,
} from "react-icons/fa";
import { useSettings } from "../context/SettingsContext";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const Contact = () => {
  const { settings } = useSettings();
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.phone || !form.message) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      setLoading(true);
      await axios.post(`${API}/api/contact/submit`, form);
      toast.success("Message sent successfully! We'll get back to you soon.");
      setForm({ name: "", phone: "", message: "" });
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const cleanPhone = (settings.phone || "").replace(/\s+/g, "");
  const cleanWhatsapp = (settings.whatsapp || settings.phone || "").replace(/\D/g, "");
  const mapsSearchUrl = settings.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`
    : "";

  const contactInfo = [
    {
      icon: <FaMapMarkerAlt className="text-amber-400 text-xl" />,
      title: "Visit Us",
      text: settings.address || "Address not configured yet",
      link: mapsSearchUrl || undefined,
    },
    {
      icon: <FaPhone className="text-amber-400 text-xl" />,
      title: "Call Us",
      text: settings.phone || "Not configured",
      link: cleanPhone ? `tel:${cleanPhone}` : undefined,
      isExternal: false,
    },
    {
      icon: <FaWhatsapp className="text-amber-400 text-xl" />,
      title: "WhatsApp",
      text: settings.whatsapp || settings.phone || "Not configured",
      link: cleanWhatsapp ? `https://wa.me/${cleanWhatsapp}` : undefined,
      isExternal: true,
    },
    {
      icon: <FaEnvelope className="text-amber-400 text-xl" />,
      title: "Email Us",
      text: settings.email || "Not configured",
      link: settings.email ? `mailto:${settings.email}` : undefined,
      isExternal: false,
    },
    {
      icon: <FaClock className="text-amber-400 text-xl" />,
      title: "Working Hours",
      text: settings.workingHours || "Mon - Sat: 10:00 AM - 8:00 PM",
    },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-900 to-indigo-900 py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Contact <span className="text-amber-400">Us</span>
          </h1>
          <p className="text-gray-300 max-w-2xl mx-auto text-lg">
            Have a question or want to place an order? We'd love to hear from you!
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-6">
                Send us a Message
              </h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    rows="5"
                    placeholder="Tell us what you need..."
                    maxLength={500}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-400 focus:border-transparent outline-none transition-all resize-none"
                  />
                  <p className="text-xs text-gray-400 mt-1 text-right">
                    {form.message.length}/500
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-amber-500 text-slate-900 font-semibold rounded-lg hover:bg-amber-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>

            {/* Contact Info */}
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-6">
                Get in Touch
              </h2>
              <div className="space-y-5">
                {contactInfo.map((info, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-4 p-4 rounded-lg bg-gray-50"
                  >
                    <div className="mt-1">{info.icon}</div>
                    <div>
                      <h3 className="font-semibold text-slate-900 text-sm">
                        {info.title}
                      </h3>
                      {info.link ? (
                        <a
                          href={info.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-600 text-sm hover:text-amber-500 transition-colors"
                        >
                          {info.text}
                        </a>
                      ) : (
                        <p className="text-gray-600 text-sm">{info.text}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Call & WhatsApp Buttons */}
              {(cleanPhone || cleanWhatsapp) && (
                <div className="flex flex-wrap gap-3 mt-6">
                  {cleanPhone && (
                    <a
                      href={`tel:${cleanPhone}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 transition-colors"
                    >
                      <FaPhone /> Call Now
                    </a>
                  )}
                  {cleanWhatsapp && (
                    <a
                      href={`https://wa.me/${cleanWhatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-lg hover:bg-emerald-500 transition-colors"
                    >
                      <FaWhatsapp size={16} /> Chat on WhatsApp
                    </a>
                  )}
                </div>
              )}

              {/* Map Embed or Placeholder */}
              <div className="mt-8 rounded-xl overflow-hidden border border-gray-200">
                {settings.mapEmbedUrl ? (
                  <iframe
                    src={settings.mapEmbedUrl}
                    title={`${settings.shopName || "Omkar Ladies Tailors"} Location`}
                    className="w-full h-64 border-0"
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="bg-gray-100 h-56 flex items-center justify-center p-6">
                    <div className="text-center text-gray-500">
                      <FaMapMarkerAlt className="text-4xl text-amber-500 mx-auto mb-2" />
                      <p className="text-sm font-medium text-slate-700 mb-1">
                        Google Map Embed Not Configured
                      </p>
                      <p className="text-xs text-gray-500 mb-3">
                        Admins can add a Google Maps embed URL in Shop Settings.
                      </p>
                      {mapsSearchUrl && (
                        <a
                          href={mapsSearchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 hover:text-amber-700"
                        >
                          Open in Google Maps <FaExternalLinkAlt size={10} />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
