import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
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
import { webApis } from "../api/apiService";
import SectionHeading from "../components/common/SectionHeading";

const Home = () => {
  const { settings } = useSettings();
  const [banners, setBanners] = useState([]);
  const [galleryImages, setGalleryImages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [currentBanner, setCurrentBanner] = useState(0);

  useEffect(() => {
    webApis
      .getPublicBanners()
      .then((res) => setBanners(res.data))
      .catch(() => {});
    webApis
      .getPublicGallery()
      .then((res) => setGalleryImages(res.data.slice(0, 6)))
      .catch(() => {});
    webApis
      .getPublicReviews()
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
      icon: <GiSewingMachine className="text-4xl text-primary" />,
      title: "Custom Blouses",
      desc: "Padded, princess-cut, boat-neck, and designer sarees blouses tailored to your exact silhouette.",
    },
    {
      icon: <GiDress className="text-4xl text-primary" />,
      title: "Bridal & Aari Couture",
      desc: "Intricate maggam, zari, and wedding blouse & lehenga stitching crafted for your big day.",
    },
    {
      icon: <GiSewingNeedle className="text-4xl text-primary" />,
      title: "Kurtis & Salwar Suits",
      desc: "Everyday ethnic wear, Anarkalis, churidars, and festive suits stitched for all-day comfort.",
    },
    {
      icon: <GiRolledCloth className="text-4xl text-primary" />,
      title: "Saree Fall & Alterations",
      desc: "Neat saree fall & pico finishing, lining additions, and quick precision alterations.",
    },
  ];

  const artSteps = [
    {
      step: "01",
      icon: <FaRulerCombined className="text-2xl text-gold" />,
      title: "20+ Point Measurement",
      desc: "Every shoulder slope, armhole curve, and neckline depth is noted personally for zero-pinch comfort.",
    },
    {
      step: "02",
      icon: <GiScissors className="text-2xl text-gold" />,
      title: "Master Pattern Cutting",
      desc: "Hand-drafted paper patterns tailored to your posture so your blouse or kurti drapes naturally.",
    },
    {
      step: "03",
      icon: <GiSewingNeedle className="text-2xl text-gold" />,
      title: "Fine Zari & Seam Work",
      desc: "Reinforced seams, clean piping, invisible zips, and delicate hand-finishing on every garment.",
    },
    {
      step: "04",
      icon: <FaCheckCircle className="text-2xl text-gold" />,
      title: "Trial & Steam Finish",
      desc: "Checked on dress forms, steam-pressed, and packed ready to wear—on time, every time.",
    },
  ];

  const activeHeroImage =
    banners.length > 0 ? banners[currentBanner]?.imageUrl : tailoringArtImg;

  return (
    <div className="bg-ivory">
      {/* ========== HERO SECTION ========== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-ivory via-blush to-blush-deep border-b border-border-theme">
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-gold/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 text-center lg:text-left animate-fade-up">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-border-strong text-primary text-xs font-semibold uppercase tracking-[0.18em] mb-5 shadow-sm">
                <GiSewingNeedle className="text-gold" />
                Exclusive Ladies Stitching Atelier
              </span>

              <h1 className="font-display text-4xl sm:text-5xl md:text-6xl 2xl:text-7xl font-bold text-ink mb-5 leading-[1.08]">
                {banners[currentBanner]?.title || (
                  <>
                    The Art of{" "}
                    <span className="text-primary italic">Perfect Fit</span>
                    <br />
                    for Every Woman
                  </>
                )}
              </h1>

              <p className="text-muted text-base sm:text-lg 2xl:text-xl max-w-xl mx-auto lg:mx-0 mb-8 leading-relaxed">
                {banners[currentBanner]?.subtitle ||
                  settings.tagline ||
                  "From hand-embroidered bridal blouses to everyday kurtis and salwar suits — crafted with heritage precision and modern comfort."}
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 justify-center lg:justify-start">
                <Link
                  to="/gallery"
                  className="px-7 py-3.5 btn-primary text-sm sm:text-base"
                >
                  Explore Designs
                </Link>
                <Link
                  to="/track-order"
                  className="px-7 py-3.5 bg-white border border-border-strong text-ink font-semibold rounded-full hover:border-primary hover:text-primary transition-all duration-300 inline-flex items-center justify-center gap-2 text-sm sm:text-base shadow-sm"
                >
                  <FaSearch size={13} /> Track Order
                </Link>
                <Link
                  to="/contact"
                  className="px-7 py-3.5 bg-blush-deep text-primary font-semibold rounded-full hover:brightness-95 transition-all duration-300 text-sm sm:text-base"
                >
                  Visit Boutique
                </Link>
              </div>

              {banners.length > 1 && (
                <div className="flex justify-center lg:justify-start gap-2 mt-8">
                  {banners.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentBanner(i)}
                      aria-label={`Banner ${i + 1}`}
                      className={`h-2.5 rounded-full transition-all ${
                        i === currentBanner
                          ? "bg-primary w-8"
                          : "bg-border-strong w-2.5"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Right 3D Tilted Atelier Showcase */}
            <div className="lg:col-span-6 perspective-1000">
              <div className="relative max-w-lg mx-auto">
                <div className="hero-tilt-3d relative rounded-3xl overflow-hidden shadow-2xl shadow-primary/15 border-4 border-white bg-white">
                  <img
                    src={activeHeroImage}
                    alt="The Art of Ladies Tailoring at Omkar Tailors"
                    className="w-full h-72 sm:h-96 lg:h-[430px] 2xl:h-[480px] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
                    <div>
                      <span className="text-[11px] uppercase tracking-widest text-gold-soft font-semibold">
                        Handcrafted Atelier
                      </span>
                      <p className="font-display text-2xl font-bold">
                        Bridal & Custom Blouses
                      </p>
                    </div>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-2.5 absolute -top-4 -left-4 bg-white/95 backdrop-blur-md px-4 py-3 rounded-2xl shadow-lg border border-border-theme animate-float-slow">
                  <div className="w-9 h-9 rounded-full bg-blush flex items-center justify-center text-primary">
                    <GiScissors size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-ink">
                      100% Ladies Only
                    </p>
                    <p className="text-[11px] text-subtle">
                      Bespoke Measurements
                    </p>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-2.5 absolute -bottom-4 -right-4 bg-white/95 backdrop-blur-md px-4 py-3 rounded-2xl shadow-lg border border-border-theme animate-float-reverse">
                  <div className="w-9 h-9 rounded-full bg-amber-50 flex items-center justify-center text-gold">
                    <FaStar size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-ink">
                      500+ Happy Clients
                    </p>
                    <p className="text-[11px] text-subtle">
                      On-Time Delivery
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== ART OF LADIES TAILORING ========== */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Craftsmanship"
            title="The Art of"
            highlight="Ladies Tailoring"
            subtitle="Four thoughtful stages that turn raw silk and cotton into a fit that feels effortless."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {artSteps.map((item) => (
              <div
                key={item.step}
                className="card-3d bg-ivory rounded-2xl p-6 border border-border-theme relative overflow-hidden"
              >
                <span className="font-display text-5xl font-bold text-primary/10 absolute top-3 right-4">
                  {item.step}
                </span>
                <div className="w-12 h-12 rounded-xl bg-white border border-border-theme flex items-center justify-center mb-5 shadow-sm">
                  {item.icon}
                </div>
                <h3 className="font-display text-2xl font-bold text-ink mb-2">
                  {item.title}
                </h3>
                <p className="text-muted text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== SERVICES SECTION ========== */}
      <section className="py-16 md:py-24 bg-blush/60 border-y border-border-theme">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="What We Stitch"
            title="Our Ladies"
            highlight="Specialties"
            subtitle="Tailored exclusively for women — from everyday cotton kurtis to intricate bridal couture."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {services.map((service, i) => (
              <div
                key={i}
                className="card-3d bg-white rounded-2xl p-7 text-center border border-border-theme shadow-sm"
              >
                <div className="w-16 h-16 rounded-2xl bg-blush flex items-center justify-center mx-auto mb-5">
                  {service.icon}
                </div>
                <h3 className="font-display text-2xl font-bold text-ink mb-2">
                  {service.title}
                </h3>
                <p className="text-muted text-sm leading-relaxed">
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
            <SectionHeading
              eyebrow="Lookbook"
              title="Recent"
              highlight="Creations"
            />

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {galleryImages.map((img) => (
                <div
                  key={img._id}
                  className="card-3d relative group overflow-hidden rounded-2xl aspect-square border border-border-theme"
                >
                  <img
                    src={img.imageUrl}
                    alt={img.caption || "Gallery"}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                  {img.caption && (
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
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
                className="inline-flex items-center gap-2 px-7 py-3 btn-primary text-sm"
              >
                View Full Gallery <FaArrowRight />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ========== REVIEWS SECTION ========== */}
      {reviews.length > 0 && (
        <section className="py-16 md:py-24 bg-ivory">
          <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Testimonials"
              title="Words From Our"
              highlight="Clients"
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {reviews.map((review) => (
                <div
                  key={review._id}
                  className="card-3d bg-white rounded-2xl p-7 border border-border-theme shadow-sm"
                >
                  <FaQuoteLeft className="text-gold text-2xl mb-4" />
                  <p className="text-body text-sm mb-5 leading-relaxed">
                    "{review.reviewText}"
                  </p>
                  <div className="flex items-center gap-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <FaStar
                        key={i}
                        className={
                          i < review.rating ? "text-gold" : "text-gray-200"
                        }
                        size={14}
                      />
                    ))}
                  </div>
                  <p className="font-semibold text-ink text-sm">
                    {review.customerName}
                  </p>
                </div>
              ))}
            </div>

            <div className="text-center mt-10">
              <Link
                to="/reviews"
                className="inline-flex items-center gap-2 text-primary hover:text-primary-dark font-semibold text-sm transition-colors"
              >
                See all reviews & share yours <FaArrowRight />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ========== CTA SECTION ========== */}
      <section className="py-16 md:py-20 bg-gradient-to-r from-primary to-primary-dark text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Ready for Your Next Custom Outfit?
          </h2>
          <p className="text-white/90 mb-8 text-base sm:text-lg max-w-2xl mx-auto">
            Visit our ladies boutique for personal measurements, fabric advice,
            and bridal blouse styling.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/contact"
              className="px-8 py-3.5 btn-gold shadow-lg"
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
