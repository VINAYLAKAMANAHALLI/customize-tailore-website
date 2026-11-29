import React, { useState } from "react";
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
import { webApis } from "../api/apiService";
import PageHeader from "../components/common/PageHeader";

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
      await webApis.submitContact({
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
      icon: <FaMapMarkerAlt className="text-primary text-lg" />,
      title: "Boutique Address",
      text: settings.address,
    },
    ...(settings.phone
      ? [
          {
            icon: <FaPhoneAlt className="text-primary text-lg" />,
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
            icon: <FaEnvelope className="text-primary text-lg" />,
            title: "Email Us",
            text: settings.email,
            link: `mailto:${settings.email}`,
          },
        ]
      : []),
    {
      icon: <FaClock className="text-primary text-lg" />,
      title: "Working Hours",
      text: settings.workingHours,
    },
  ];

  const SHOP_COORDS = "15.469790,75.020791";
  const mapEmbedUrl =
    settings.mapEmbedUrl ||
    `https://maps.google.com/maps?q=${SHOP_COORDS}&z=16&output=embed`;
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${SHOP_COORDS}`;

  return (
    <div className="bg-ivory min-h-screen">
      <PageHeader
        badge="Visit Our Boutique"
        title="Contact"
        highlight="Us"
        subtitle="Book a ladies stitching measurement, discuss bridal blouse designs, or call our boutique directly."
      >
        <div className="flex flex-wrap justify-center gap-3">
          {settings.phone && (
            <a
              href={`tel:${settings.phone}`}
              className="inline-flex items-center gap-2 px-6 py-3 btn-primary"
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
      </PageHeader>

      <section className="py-16 md:py-20">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
            <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-border-theme">
              <h2 className="font-display text-3xl font-bold text-ink mb-2">
                Send an Inquiry
              </h2>
              <p className="text-sm text-muted mb-6">
                Tell us about your outfit, occasion, or measurement visit.
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-body mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className={`input-theme ${
                      errors.name ? "border-red-500" : ""
                    }`}
                  />
                  {errors.name && (
                    <p className="text-xs text-red-600 mt-1">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-body mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    className={`input-theme ${
                      errors.phone ? "border-red-500" : ""
                    }`}
                  />
                  {errors.phone && (
                    <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-body mb-1">
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    rows="5"
                    placeholder="Tell us what you'd like stitched (e.g. Bridal Blouse, Kurti, Salwar Suit)..."
                    maxLength={500}
                    className={`input-theme resize-none ${
                      errors.message ? "border-red-500" : ""
                    }`}
                  />
                  <div className="flex justify-between items-center mt-1">
                    {errors.message ? (
                      <p className="text-xs text-red-600">{errors.message}</p>
                    ) : (
                      <span />
                    )}
                    <p className="text-xs text-subtle">
                      {form.message.length}/500
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 btn-primary rounded-xl disabled:opacity-50"
                >
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>

            <div className="space-y-6">
              <div className="space-y-3.5">
                {contactInfo.map((info, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-4 p-4 sm:p-5 rounded-2xl bg-white border border-border-theme shadow-sm"
                  >
                    <div className="w-10 h-10 rounded-full bg-blush flex items-center justify-center shrink-0">
                      {info.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-ink text-sm">
                        {info.title}
                      </h3>
                      {info.link ? (
                        <a
                          href={info.link}
                          target={info.external ? "_blank" : undefined}
                          rel={info.external ? "noopener noreferrer" : undefined}
                          className="text-muted text-sm hover:text-primary transition-colors font-medium"
                        >
                          {info.text}
                        </a>
                      ) : (
                        <p className="text-muted text-sm">{info.text}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-3xl overflow-hidden border border-border-theme bg-white shadow-sm">
                <iframe
                  src={mapEmbedUrl}
                  title="Omkar Ladies Tailors Location"
                  className="w-full h-72 border-0"
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <div className="p-4 bg-blush/50 border-t border-border-theme flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-sm text-body">
                    <FaMapMarkerAlt className="text-primary mt-0.5 shrink-0" />
                    <span className="font-medium">
                      {settings.address || "Madihal, Near Gayakwad Hall, Ashok Nivas, Dharwad"}
                    </span>
                  </div>
                  <a
                    href={mapsSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 btn-primary text-xs shrink-0"
                  >
                    <FaDirections /> Get Directions
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
