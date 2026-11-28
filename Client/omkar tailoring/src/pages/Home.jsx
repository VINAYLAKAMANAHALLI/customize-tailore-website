import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  GiSewingNeedle,
  GiSewingMachine,
  GiRolledCloth,
  GiDress,
  GiScissors,
} from "react-icons/gi";
import {
  FaStar,
  FaArrowRight,
  FaQuoteLeft,
  FaRulerCombined,
  FaCheckCircle,
  FaSearch,
} from "react-icons/fa";
import tailoringArtImg from "../assets/tailoring-art.jpg";
import { useSettings } from "../context/SettingsContext";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const Home = () => {
  const { settings } = useSettings();
  const [banners, setBanners] = useState([]);
  const [galleryImages, setGalleryImages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [currentBanner, setCurrentBanner] = useState(0);

  useEffect(() => {
    axios
      .get(`${API}/api/banners`)
      .then((res) => setBanners(res.data))
      .catch(() => {});
    axios
      .get(`${API}/api/gallery`)
      .then((res) => setGalleryImages(res.data.slice(0, 6)))
      .catch(() => {});
    axios
      .get(`${API}/api/reviews`)
      .then((res) => setReviews(res.data.slice(0, 3)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners]);

  const services = [
    {
      icon: <GiSewingMachine className="text-4xl text-[#6B1D3A]" />,
      title: "Custom Blouses",
      desc: "Padded, princess-cut, boat-neck, and designer sarees blouses tailored to your exact silhouette.",
    },
    {
      icon: <GiDress className="text-4xl text-[#6B1D3A]" />,
      title: "Bridal & Aari Couture",
      desc: "Intricate maggam, zari, and wedding blouse & lehenga stitching crafted for your big day.",
    },
    {
      icon: <GiSewingNeedle className="text-4xl text-[#6B1D3A]" />,
      title: "Kurtis & Salwar Suits",
      desc: "Everyday ethnic wear, Anarkalis, churidars, and festive suits stitched for all-day comfort.",
    },
    {
      icon: <GiRolledCloth className="text-4xl text-[#6B1D3A]" />,
      title: "Saree Fall & Alterations",
      desc: "Neat saree fall & pico finishing, lining additions, and quick precision alterations.",
    },
  ];

  const artSteps = [
    {
      step: "01",
      icon: <FaRulerCombined className="text-2xl text-[#C59B27]" />,
      title: "20+ Point Measurement",
      desc: "Every shoulder slope, armhole curve, and neckline depth is noted personally for zero-pinch comfort.",
    },
    {
      step: "02",
      icon: <GiScissors className="text-2xl text-[#C59B27]" />,
      title: "Master Pattern Cutting",
      desc: "Hand-drafted paper patterns tailored to your posture so your blouse or kurti drapes naturally.",
    },
    {
      step: "03",
      icon: <GiSewingNeedle className="text-2xl text-[#C59B27]" />,
      title: "Fine Zari & Seam Work",
      desc: "Reinforced seams, clean piping, invisible zips, and delicate hand-finishing on every garment.",
    },
    {
      step: "04",
      icon: <FaCheckCircle className="text-2xl text-[#C59B27]" />,
      title: "Trial & Steam Finish",
      desc: "Checked on dress forms, steam-pressed, and packed ready to wear—on time, every time.",
    },
  ];

  const activeHeroImage =
    banners.length > 0 ? banners[currentBanner]?.imageUrl : tailoringArtImg;

  return (
    <div className="bg-[#FDFBF7]">
      {/* ========== HERO SECTION (LIGHT & RICH WITH 3D ATELIER SHOWCASE) ========== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FDFBF7] via-[#F9EFEA] to-[#F3E4DB] border-b border-[#EEDFD6]">
        {/* Soft decorative ambient blobs */}
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-[#C59B27]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 right-0 w-96 h-96 bg-[#6B1D3A]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 text-center lg:text-left animate-fade-up">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#E6D4CA] text-[#6B1D3A] text-xs font-semibold uppercase tracking-[0.18em] mb-5 shadow-sm">
                <GiSewingNeedle className="text-[#C59B27]" />
                Exclusive Ladies Stitching Atelier
              </span>

              <h1 className="font-display text-4xl sm:text-5xl md:text-6xl 2xl:text-7xl font-bold text-[#241B20] mb-5 leading-[1.08]">
                {banners[currentBanner]?.title || (
                  <>
                    The Art of{" "}
                    <span className="text-[#6B1D3A] italic">Perfect Fit</span>
                    <br />
                    for Every Woman
                  </>
                )}
              </h1>

              <p className="text-[#5E4B56] text-base sm:text-lg 2xl:text-xl max-w-xl mx-auto lg:mx-0 mb-8 leading-relaxed">
                {banners[currentBanner]?.subtitle ||
                  settings.tagline ||
                  "From hand-embroidered bridal blouses to everyday kurtis and salwar suits — crafted with heritage precision and modern comfort."}
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 justify-center lg:justify-start">
                <Link
                  to="/gallery"
                  className="px-7 py-3.5 bg-[#6B1D3A] text-white font-semibold rounded-full hover:bg-[#53152C] transition-all duration-300 shadow-lg shadow-[#6B1D3A]/20 text-sm sm:text-base"
                >
                  Explore Designs
                </Link>
                <Link
                  to="/track-order"
                  className="px-7 py-3.5 bg-white border border-[#D9C3B8] text-[#241B20] font-semibold rounded-full hover:border-[#6B1D3A] hover:text-[#6B1D3A] transition-all duration-300 inline-flex items-center justify-center gap-2 text-sm sm:text-base shadow-sm"
                >
                  <FaSearch size={13} /> Track Order
                </Link>
                <Link
                  to="/contact"
                  className="px-7 py-3.5 bg-[#F4E6DC] text-[#6B1D3A] font-semibold rounded-full hover:bg-[#EAD4C6] transition-all duration-300 text-sm sm:text-base"
                >
                  Visit Boutique
                </Link>
              </div>

              {/* Banner switcher dots */}
              {banners.length > 1 && (
                <div className="flex justify-center lg:justify-start gap-2 mt-8">
                  {banners.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentBanner(i)}
                      aria-label={`Banner ${i + 1}`}
                      className={`h-2.5 rounded-full transition-all ${
                        i === currentBanner
                          ? "bg-[#6B1D3A] w-8"
                          : "bg-[#D9C3B8] w-2.5"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Right 3D Tilted Atelier Showcase */}
            <div className="lg:col-span-6 perspective-1000">
              <div className="relative max-w-lg mx-auto">
                <div className="hero-tilt-3d relative rounded-3xl overflow-hidden shadow-2xl shadow-[#6B1D3A]/15 border-4 border-white bg-white">
                  <img
                    src={activeHeroImage}
                    alt="The Art of Ladies Tailoring at Omkar Tailors"
                    className="w-full h-72 sm:h-96 lg:h-[430px] 2xl:h-[480px] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#241B20]/50 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
                    <div>
                      <span className="text-[11px] uppercase tracking-widest text-[#F4D58D] font-semibold">
                        Handcrafted Atelier
                      </span>
                      <p className="font-display text-2xl font-bold">
                        Bridal & Custom Blouses
                      </p>
                    </div>
                  </div>
                </div>

                {/* Floating 3D Badges */}
                <div className="hidden sm:flex items-center gap-2.5 absolute -top-4 -left-4 bg-white/95 backdrop-blur-md px-4 py-3 rounded-2xl shadow-lg border border-[#EEDFD6] animate-float-slow">
                  <div className="w-9 h-9 rounded-full bg-[#F9EFEA] flex items-center justify-center text-[#6B1D3A]">
                    <GiScissors size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#241B20]">
                      100% Ladies Only
                    </p>
                    <p className="text-[11px] text-[#7A6671]">
                      Bespoke Measurements
                    </p>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-2.5 absolute -bottom-4 -right-4 bg-white/95 backdrop-blur-md px-4 py-3 rounded-2xl shadow-lg border border-[#EEDFD6] animate-float-reverse">
                  <div className="w-9 h-9 rounded-full bg-amber-50 flex items-center justify-center text-[#C59B27]">
                    <FaStar size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#241B20]">
                      500+ Happy Clients
                    </p>
                    <p className="text-[11px] text-[#7A6671]">
                      On-Time Delivery
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== ART OF LADIES TAILORING (3D PROCESS CARDS) ========== */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C2E]">
              Craftsmanship
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#241B20] mt-2 mb-3">
              The Art of <span className="text-[#6B1D3A]">Ladies Tailoring</span>
            </h2>
            <p className="text-[#5E4B56] text-sm sm:text-base">
              Four thoughtful stages that turn raw silk and cotton into a fit
              that feels effortless.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {artSteps.map((item) => (
              <div
                key={item.step}
                className="card-3d bg-[#FDFBF7] rounded-2xl p-6 border border-[#EEDFD6] relative overflow-hidden"
              >
                <span className="font-display text-5xl font-bold text-[#6B1D3A]/10 absolute top-3 right-4">
                  {item.step}
                </span>
                <div className="w-12 h-12 rounded-xl bg-white border border-[#EEDFD6] flex items-center justify-center mb-5 shadow-sm">
                  {item.icon}
                </div>
                <h3 className="font-display text-2xl font-bold text-[#241B20] mb-2">
                  {item.title}
                </h3>
                <p className="text-[#5E4B56] text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== SERVICES SECTION ========== */}
      <section className="py-16 md:py-24 bg-[#F9EFEA]/60 border-y border-[#EEDFD6]">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C2E]">
              What We Stitch
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#241B20] mt-2 mb-3">
              Our Ladies <span className="text-[#6B1D3A]">Specialties</span>
            </h2>
            <p className="text-[#5E4B56] max-w-xl mx-auto text-sm sm:text-base">
              Tailored exclusively for women — from everyday cotton kurtis to
              intricate bridal couture.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {services.map((service, i) => (
              <div
                key={i}
                className="card-3d bg-white rounded-2xl p-7 text-center border border-[#EEDFD6] shadow-sm"
              >
                <div className="w-16 h-16 rounded-2xl bg-[#F9EFEA] flex items-center justify-center mx-auto mb-5">
                  {service.icon}
                </div>
                <h3 className="font-display text-2xl font-bold text-[#241B20] mb-2">
                  {service.title}
                </h3>
                <p className="text-[#5E4B56] text-sm leading-relaxed">
                  {service.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== GALLERY PREVIEW ========== */}
      {galleryImages.length > 0 && (
        <section className="py-16 md:py-24 bg-white">
          <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C2E]">
                Lookbook
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#241B20] mt-2 mb-3">
                Recent <span className="text-[#6B1D3A]">Creations</span>
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {galleryImages.map((img) => (
                <div
                  key={img._id}
                  className="card-3d relative group overflow-hidden rounded-2xl aspect-square border border-[#EEDFD6]"
                >
                  <img
                    src={img.imageUrl}
                    alt={img.caption || "Gallery"}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                  {img.caption && (
                    <div className="absolute inset-0 bg-gradient-to-t from-[#241B20]/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
                      <p className="text-white text-sm p-4 font-medium">
                        {img.caption}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="text-center mt-10">
              <Link
                to="/gallery"
                className="inline-flex items-center gap-2 px-7 py-3 bg-[#6B1D3A] text-white rounded-full hover:bg-[#53152C] transition-all font-semibold text-sm shadow-md"
              >
                View Full Gallery <FaArrowRight />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ========== REVIEWS SECTION ========== */}
      {reviews.length > 0 && (
        <section className="py-16 md:py-24 bg-[#FDFBF7]">
          <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C2E]">
                Testimonials
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#241B20] mt-2">
                Words From Our <span className="text-[#6B1D3A]">Clients</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {reviews.map((review) => (
                <div
                  key={review._id}
                  className="card-3d bg-white rounded-2xl p-7 border border-[#EEDFD6] shadow-sm"
                >
                  <FaQuoteLeft className="text-[#C59B27] text-2xl mb-4" />
                  <p className="text-[#4A3842] text-sm mb-5 leading-relaxed">
                    "{review.reviewText}"
                  </p>
                  <div className="flex items-center gap-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <FaStar
                        key={i}
                        className={
                          i < review.rating ? "text-[#C59B27]" : "text-gray-200"
                        }
                        size={14}
                      />
                    ))}
                  </div>
                  <p className="font-semibold text-[#241B20] text-sm">
                    {review.customerName}
                  </p>
                </div>
              ))}
            </div>

            <div className="text-center mt-10">
              <Link
                to="/reviews"
                className="inline-flex items-center gap-2 text-[#6B1D3A] hover:text-[#53152C] font-semibold text-sm transition-colors"
              >
                See all reviews & share yours <FaArrowRight />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ========== CTA SECTION ========== */}
      <section className="py-16 md:py-20 bg-gradient-to-r from-[#6B1D3A] via-[#7D2445] to-[#57162E] text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Ready for Your Next Custom Outfit?
          </h2>
          <p className="text-rose-100/90 mb-8 text-base sm:text-lg max-w-2xl mx-auto">
            Visit our ladies boutique for personal measurements, fabric advice,
            and bridal blouse styling.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/contact"
              className="px-8 py-3.5 bg-gradient-to-r from-[#C59B27] to-[#D4AF37] text-[#241B20] font-semibold rounded-full hover:brightness-105 transition-all shadow-lg"
            >
              Visit or Contact Us
            </Link>
            <Link
              to="/about"
              className="px-8 py-3.5 border border-white/40 text-white font-semibold rounded-full hover:bg-white/10 transition-all"
            >
              Meet Our Team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
