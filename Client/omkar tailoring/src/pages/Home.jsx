import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  GiSewingNeedle,
  GiSewingMachine,
  GiRolledCloth,
  GiDress,
} from "react-icons/gi";
import { FaStar, FaArrowRight, FaQuoteLeft } from "react-icons/fa";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const Home = () => {
  const [banners, setBanners] = useState([]);
  const [galleryImages, setGalleryImages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [currentBanner, setCurrentBanner] = useState(0);

  useEffect(() => {
    // Fetch public data
    axios.get(`${API}/api/banners`).then((res) => setBanners(res.data)).catch(() => {});
    axios.get(`${API}/api/gallery`).then((res) => setGalleryImages(res.data.slice(0, 6))).catch(() => {});
    axios.get(`${API}/api/reviews`).then((res) => setReviews(res.data.slice(0, 3))).catch(() => {});
  }, []);

  // Auto-rotate banners
  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners]);

  const services = [
    {
      icon: <GiSewingMachine className="text-4xl text-amber-400" />,
      title: "Custom Blouses",
      desc: "Designer, padded, princess-cut, and everyday blouses stitched with flawless fitting, lining, and piping.",
    },
    {
      icon: <GiDress className="text-4xl text-amber-400" />,
      title: "Bridal & Designer Wear",
      desc: "Exquisite bridal blouses, lehengas, gowns, and festive wear crafted with intricate finishing.",
    },
    {
      icon: <GiSewingNeedle className="text-4xl text-amber-400" />,
      title: "Kurtis & Salwar Suits",
      desc: "Custom-tailored kurtis, Anarkalis, Patiala suits, and palazzo sets designed to your exact measurements.",
    },
    {
      icon: <GiRolledCloth className="text-4xl text-amber-400" />,
      title: "Saree Fall, Pico & Alterations",
      desc: "Neat saree fall & pico finishing along with precision alterations to give your outfits the perfect fit.",
    },
  ];

  return (
    <div>
      {/* ========== HERO SECTION ========== */}
      <section className="relative bg-slate-900 min-h-[70vh] flex items-center overflow-hidden">
        {/* Banner Image Background */}
        {banners.length > 0 ? (
          <div className="absolute inset-0">
            <img
              src={banners[currentBanner]?.imageUrl}
              alt="Banner"
              className="w-full h-full object-cover opacity-30 transition-all duration-1000"
            />
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900" />
        )}

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <span className="inline-block px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs sm:text-sm font-semibold uppercase tracking-wider mb-5">
            Exclusive Ladies Tailoring Boutique
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            {banners[currentBanner]?.title || (
              <>
                Crafting <span className="text-amber-400">Perfect Fits</span>
                <br />
                For Every Woman
              </>
            )}
          </h1>
          <p className="text-gray-300 text-lg sm:text-xl max-w-2xl mx-auto mb-8">
            {banners[currentBanner]?.subtitle ||
              "100% dedicated to ladies custom stitching — from designer blouses and bridal lehengas to kurtis, salwar suits, and saree finishing."}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/gallery"
              className="px-8 py-3 bg-amber-500 text-slate-900 font-semibold rounded-lg hover:bg-amber-400 transition-all duration-300 shadow-lg shadow-amber-500/25"
            >
              View Our Work
            </Link>
            <Link
              to="/track-order"
              className="px-8 py-3 bg-white/10 border-2 border-amber-400 text-amber-300 font-semibold rounded-lg hover:bg-amber-400 hover:text-slate-900 transition-all duration-300"
            >
              Track Your Order
            </Link>
            <Link
              to="/contact"
              className="px-8 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-slate-900 transition-all duration-300"
            >
              Contact Us
            </Link>
          </div>

          {/* Banner dots */}
          {banners.length > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {banners.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentBanner(i)}
                  className={`w-3 h-3 rounded-full transition-all ${
                    i === currentBanner ? "bg-amber-400 w-6" : "bg-gray-500"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ========== SERVICES SECTION ========== */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Our <span className="text-amber-500">Services</span>
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Specialized ladies tailoring services crafted for comfort, elegance, and a bespoke fit.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service, i) => (
              <div
                key={i}
                className="bg-gray-50 rounded-xl p-6 text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100"
              >
                <div className="mb-4 flex justify-center">{service.icon}</div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  {service.title}
                </h3>
                <p className="text-gray-500 text-sm">{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== GALLERY PREVIEW ========== */}
      {galleryImages.length > 0 && (
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-14">
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
                Our <span className="text-amber-500">Gallery</span>
              </h2>
              <p className="text-gray-500 max-w-xl mx-auto">
                A glimpse of our finest work and creations.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {galleryImages.map((img) => (
                <div
                  key={img._id}
                  className="relative group overflow-hidden rounded-xl aspect-square"
                >
                  <img
                    src={img.imageUrl}
                    alt={img.caption || "Gallery"}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  {img.caption && (
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
                      <p className="text-white text-sm p-4">{img.caption}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="text-center mt-10">
              <Link
                to="/gallery"
                className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-all font-medium"
              >
                View Full Gallery <FaArrowRight />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ========== REVIEWS SECTION ========== */}
      {reviews.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-14">
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
                What Our <span className="text-amber-500">Customers Say</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {reviews.map((review) => (
                <div
                  key={review._id}
                  className="bg-gray-50 rounded-xl p-6 border border-gray-100"
                >
                  <FaQuoteLeft className="text-amber-400 text-2xl mb-4" />
                  <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                    "{review.reviewText}"
                  </p>
                  <div className="flex items-center gap-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <FaStar
                        key={i}
                        className={
                          i < review.rating
                            ? "text-amber-400"
                            : "text-gray-300"
                        }
                        size={14}
                      />
                    ))}
                  </div>
                  <p className="font-semibold text-slate-900">
                    {review.customerName}
                  </p>
                </div>
              ))}
            </div>

            <div className="text-center mt-10">
              <Link
                to="/reviews"
                className="inline-flex items-center gap-2 text-amber-500 hover:text-amber-600 font-medium transition-colors"
              >
                See all reviews & leave yours <FaArrowRight />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ========== CTA SECTION ========== */}
      <section className="py-16 bg-gradient-to-r from-slate-900 to-indigo-900">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to Get Your Perfect Fit?
          </h2>
          <p className="text-gray-300 mb-8 text-lg">
            Visit our shop or reach out to us. We'd love to create something special for you.
          </p>
          <Link
            to="/contact"
            className="inline-block px-8 py-3 bg-amber-500 text-slate-900 font-semibold rounded-lg hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/25"
          >
            Contact Us Today
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
