import React from "react";
import { Link } from "react-router-dom";
import {
  GiSewingNeedle,
  GiSewingMachine,
  GiScissors,
} from "react-icons/gi";
import {
  FaCheckCircle,
  FaUsers,
  FaClock,
  FaAward,
} from "react-icons/fa";

const About = () => {
  const highlights = [
    {
      icon: <FaUsers className="text-3xl text-amber-400" />,
      title: "500+ Happy Customers",
      desc: "Trusted by hundreds of women for custom blouses, bridal wear, and daily outfits.",
    },
    {
      icon: <FaClock className="text-3xl text-amber-400" />,
      title: "On-Time Delivery",
      desc: "We value your special occasions and ensure timely delivery of every order.",
    },
    {
      icon: <FaAward className="text-3xl text-amber-400" />,
      title: "Quality Craftsmanship",
      desc: "Every stitch, lining, and piping detail is made with precision and care.",
    },
    {
      icon: <GiSewingMachine className="text-3xl text-amber-400" />,
      title: "Modern Equipment",
      desc: "Using precision sewing, pico, and overlock machines for salon-grade finishing.",
    },
  ];

  const whyUs = [
    "Custom ladies measurements for a flattering fit",
    "Expert stitching for blouses, kurtis & salwar suits",
    "Bridal lehengas, gowns & intricate designer wear",
    "Padded, princess-cut, lining & piping specialization",
    "Saree fall, pico & quick outfit alterations",
    "Transparent pricing with live order tracking",
  ];

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-900 to-indigo-900 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            About <span className="text-amber-400">Us</span>
          </h1>
          <p className="text-gray-300 max-w-2xl mx-auto text-lg">
            Exclusive Ladies Custom Tailoring — where every stitch celebrates grace, comfort, and style.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <GiScissors className="text-amber-500 text-3xl" />
                <h2 className="text-3xl font-bold text-slate-900">
                  Our Story
                </h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">
                Omkar Tailors is a dedicated ladies-only custom tailoring boutique
                serving women with passion, precision, and care. What started as a
                neighborhood stitching studio has grown into a trusted destination
                for bespoke women's wear.
              </p>
              <p className="text-gray-600 leading-relaxed mb-4">
                We believe every woman deserves outfits tailored exclusively to her
                comfort and silhouette. From perfectly contoured designer blouses to
                flowy salwar suits and kurtis, we put our heart into every piece we
                create.
              </p>
              <p className="text-gray-600 leading-relaxed">
                Whether it's bridal lehengas, festive gowns, everyday kurtis, or
                saree fall, pico, and alterations — we handle every garment with
                refined craftsmanship and on-time delivery.
              </p>
            </div>
            <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-2xl p-8 flex items-center justify-center">
              <div className="text-center">
                <GiSewingNeedle className="text-7xl text-amber-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-slate-900 mb-2">
                  Omkar Ladies Tailors
                </h3>
                <p className="text-gray-500 italic">
                  "Exclusive Ladies Custom Stitching & Bridal Wear"
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {highlights.map((item, i) => (
              <div
                key={i}
                className="bg-white rounded-xl p-6 text-center shadow-sm hover:shadow-lg transition-all duration-300"
              >
                <div className="mb-4 flex justify-center">{item.icon}</div>
                <h3 className="font-semibold text-slate-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-gray-500 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-slate-900 text-center mb-12">
            Why Choose <span className="text-amber-500">Omkar Tailors?</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {whyUs.map((point, i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-4 rounded-lg bg-gray-50"
              >
                <FaCheckCircle className="text-amber-500 shrink-0" />
                <span className="text-gray-700">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-slate-900 to-indigo-900">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Let's Create Something Beautiful Together
          </h2>
          <p className="text-gray-300 mb-8">
            Visit our shop or reach out — we're excited to work with you!
          </p>
          <Link
            to="/contact"
            className="inline-block px-8 py-3 bg-amber-500 text-slate-900 font-semibold rounded-lg hover:bg-amber-400 transition-all"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
};

export default About;
