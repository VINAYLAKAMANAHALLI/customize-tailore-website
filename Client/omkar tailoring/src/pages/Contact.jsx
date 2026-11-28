import React, { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaClock,
  FaWhatsapp,
  FaDirections,
} from "react-icons/fa";
import { useSettings } from "../context/SettingsContext";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const PHONE_REGEX = /^[6-9]\d{9}$/;

const cleanPhone = (value = "") => {
  const digits = String(value).replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
};

const Contact = () => {
  const { settings } = useSettings();
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const whatsappClean = (settings.whatsapp || settings.phone || "").replace(/\D/g, "");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    const name = form.name.trim();
    const phone = cleanPhone(form.phone);
    const message = form.message.trim();

    if (name.length < 2) {
      nextErrors.name = "Name must be at least 2 characters";
    }
    if (!PHONE_REGEX.test(phone)) {
      nextErrors.phone = "Enter a valid 10-digit mobile number";
    }
    if (message.length < 5) {
      nextErrors.message = "Message must be at least 5 characters";
    } else if (message.length > 500) {
      nextErrors.message = "Message cannot exceed 500 characters";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    try {
      setLoading(true);
      await axios.post(`${API}/api/contact/submit`, {
        name: form.name.trim(),
        phone: cleanPhone(form.phone),
        message: form.message.trim(),
      });
      toast.success("Message sent successfully! We'll get back to you soon.");
      setForm({ name: "", phone: "", message: "" });
      setErrors({});
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("Contact submit error:", error);
      }
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const contactInfo = [
    {
      icon: <FaMapMarkerAlt className="text-[#6B1D3A] text-lg" />,
      title: "Boutique Address",
      text: settings.address,
    },
    ...(settings.phone
      ? [
          {
            icon: <FaPhoneAlt className="text-[#6B1D3A] text-lg" />,
            title: "Call Us",
            text: settings.phone,
            link: `tel:${settings.phone}`,
          },
        ]
      : []),
    ...(whatsappClean
      ? [
          {
            icon: <FaWhatsapp className="text-emerald-600 text-xl" />,
            title: "WhatsApp",
            text: settings.whatsapp || settings.phone,
            link: `https://wa.me/${whatsappClean}`,
            external: true,
          },
        ]
      : []),
    ...(settings.email
      ? [
          {
            icon: <FaEnvelope className="text-[#6B1D3A] text-lg" />,
            title: "Email Us",
            text: settings.email,
            link: `mailto:${settings.email}`,
          },
        ]
      : []),
    {
      icon: <FaClock className="text-[#6B1D3A] text-lg" />,
      title: "Working Hours",
      text: settings.workingHours,
    },
  ];

  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    settings.address || "Omkar Ladies Tailors"
  )}`;

  return (
    <div className="bg-[#FDFBF7] min-h-screen">
      {/* Header */}
      <section className="bg-gradient-to-br from-[#F9EFEA] via-[#FDFBF7] to-[#F4E6DC] py-16 md:py-24 border-b border-[#EEDFD6]">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 text-center animate-fade-up">
          <span className="inline-block px-4 py-1.5 rounded-full bg-white border border-[#E6D4CA] text-[#6B1D3A] text-xs font-semibold uppercase tracking-widest mb-4 shadow-sm">
            Visit Our Boutique
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#241B20] mb-4">
            Contact <span className="text-[#6B1D3A]">Us</span>
          </h1>
          <p className="text-[#5E4B56] max-w-2xl mx-auto text-base sm:text-lg mb-7">
            Book a ladies stitching measurement, discuss bridal blouse designs,
            or call our boutique directly.
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            {settings.phone && (
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#6B1D3A] text-white font-semibold rounded-full hover:bg-[#53152C] transition-all shadow-md"
              >
                <FaPhoneAlt size={13} /> Call Now
              </a>
            )}
            {whatsappClean && (
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white font-semibold rounded-full hover:bg-emerald-700 transition-all shadow-md"
              >
                <FaWhatsapp size={16} /> Chat on WhatsApp
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Form & Details */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
            {/* Contact Form */}
            <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-[#EEDFD6]">
              <h2 className="font-display text-3xl font-bold text-[#241B20] mb-2">
                Send an Inquiry
              </h2>
              <p className="text-sm text-[#5E4B56] mb-6">
                Tell us about your outfit, occasion, or measurement visit.
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-[#3B2C33] mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className={`w-full px-4 py-3 rounded-xl border bg-[#FDFBF7] focus:ring-2 focus:ring-[#6B1D3A] focus:border-transparent outline-none transition-all ${
                      errors.name ? "border-red-500" : "border-[#E6D4CA]"
                    }`}
                  />
                  {errors.name && (
                    <p className="text-xs text-red-600 mt-1">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#3B2C33] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    className={`w-full px-4 py-3 rounded-xl border bg-[#FDFBF7] focus:ring-2 focus:ring-[#6B1D3A] focus:border-transparent outline-none transition-all ${
                      errors.phone ? "border-red-500" : "border-[#E6D4CA]"
                    }`}
                  />
                  {errors.phone && (
                    <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#3B2C33] mb-1">
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    rows="5"
                    placeholder="Tell us what you'd like stitched (e.g. Bridal Blouse, Kurti, Salwar Suit)..."
                    maxLength={500}
                    className={`w-full px-4 py-3 rounded-xl border bg-[#FDFBF7] focus:ring-2 focus:ring-[#6B1D3A] focus:border-transparent outline-none transition-all resize-none ${
                      errors.message ? "border-red-500" : "border-[#E6D4CA]"
                    }`}
                  />
                  <div className="flex justify-between items-center mt-1">
                    {errors.message ? (
                      <p className="text-xs text-red-600">{errors.message}</p>
                    ) : (
                      <span />
                    )}
                    <p className="text-xs text-[#7A6671]">
                      {form.message.length}/500
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-[#6B1D3A] text-white font-semibold rounded-xl hover:bg-[#53152C] transition-all disabled:opacity-50 shadow-md"
                >
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>

            {/* Contact Info + Map */}
            <div className="space-y-6">
              <div className="space-y-3.5">
                {contactInfo.map((info, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-4 p-4 sm:p-5 rounded-2xl bg-white border border-[#EEDFD6] shadow-sm"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#F9EFEA] flex items-center justify-center shrink-0">
                      {info.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#241B20] text-sm">
                        {info.title}
                      </h3>
                      {info.link ? (
                        <a
                          href={info.link}
                          target={info.external ? "_blank" : undefined}
                          rel={info.external ? "noopener noreferrer" : undefined}
                          className="text-[#5E4B56] text-sm hover:text-[#6B1D3A] transition-colors font-medium"
                        >
                          {info.text}
                        </a>
                      ) : (
                        <p className="text-[#5E4B56] text-sm">{info.text}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-3xl overflow-hidden border border-[#EEDFD6] bg-white shadow-sm">
                {settings.mapEmbedUrl ? (
                  <iframe
                    src={settings.mapEmbedUrl}
                    title="Shop Location"
                    className="w-full h-72 border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="bg-[#F9EFEA] h-64 flex items-center justify-center p-6 text-center">
                    <div>
                      <FaMapMarkerAlt className="text-4xl text-[#6B1D3A] mx-auto mb-3" />
                      <p className="text-sm text-[#3B2C33] font-medium mb-3">
                        {settings.address}
                      </p>
                      <a
                        href={mapsSearchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#6B1D3A] text-white rounded-full text-xs font-semibold hover:bg-[#53152C] transition-all"
                      >
                        <FaDirections /> Open in Google Maps
                      </a>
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
