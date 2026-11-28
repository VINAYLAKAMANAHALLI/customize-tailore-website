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
  FaHeart,
} from "react-icons/fa";
import staffGroupImg from "../assets/staff-group.jpg";

const About = () => {
  const highlights = [
    {
      icon: <FaUsers className="text-3xl text-[#6B1D3A]" />,
      title: "500+ Happy Women",
      desc: "Trusted by brides, professionals, and families across generations.",
    },
    {
      icon: <FaClock className="text-3xl text-[#6B1D3A]" />,
      title: "On-Time Delivery",
      desc: "Clear delivery dates and live order tracking so you never wait.",
    },
    {
      icon: <FaAward className="text-3xl text-[#6B1D3A]" />,
      title: "Master Craftsmanship",
      desc: "Every dart, neckline, and piping line is finished with care.",
    },
    {
      icon: <GiSewingMachine className="text-3xl text-[#6B1D3A]" />,
      title: "Dedicated Ladies Team",
      desc: "Comfortable, private fittings and experienced female artisans.",
    },
  ];

  const stories = [
    {
      tag: "Bridal Story",
      title: "The 48-Hour Wedding Blouse Rescue",
      story:
        "A bride walked into our shop two days before her muhurtham with an ill-fitting blouse stitched elsewhere. Our team stayed past closing, re-drafted her pattern from scratch, added custom zari piping, and delivered a tear-free, picture-perfect fit the next evening.",
    },
    {
      tag: "Heritage Story",
      title: "Three Generations, One Measurement Book",
      story:
        "From grandmothers bringing Kanjeevaram sarees for fall-pico and classic cotton blouses, to daughters designing modern padded boat-necks — entire families have trusted Omkar Ladies Tailors for every festival and milestone.",
    },
    {
      tag: "Everyday Craft",
      title: "Why Comfort Always Comes First",
      story:
        "A beautiful blouse should never pinch at the armhole or slip off the shoulder. We take over 20 personal measurements and save them digitally so every kurti, suit, and blouse feels effortless from morning to night.",
    },
  ];

  const whyUs = [
    "100% exclusive ladies & bridal custom stitching",
    "Saved digital measurements for effortless repeat orders",
    "Comfortable, private measurement & trial experience",
    "Transparent pricing with advance & balance tracking",
    "Specialist finishing: Aari, Maggam, Lining, Padded & Piping",
    "Quick turnaround on saree fall, pico & alterations",
  ];

  return (
    <div className="bg-[#FDFBF7]">
      {/* Header */}
      <section className="bg-gradient-to-br from-[#F9EFEA] via-[#FDFBF7] to-[#F4E6DC] py-16 md:py-24 border-b border-[#EEDFD6]">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fade-up">
          <span className="inline-block px-4 py-1.5 rounded-full bg-white border border-[#E6D4CA] text-[#6B1D3A] text-xs font-semibold uppercase tracking-widest mb-4 shadow-sm">
            Our Heritage & Team
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#241B20] mb-4">
            About <span className="text-[#6B1D3A]">Omkar Tailors</span>
          </h1>
          <p className="text-[#5E4B56] max-w-2xl mx-auto text-base sm:text-lg">
            Behind every perfectly fitted blouse and bridal lehenga is a family
            of dedicated artisans who care about every stitch.
          </p>
        </div>
      </section>

      {/* Group Staff Photo + Founding Story */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Staff Group Portrait */}
            <div className="lg:col-span-6 perspective-1000">
              <div className="hero-tilt-3d relative rounded-3xl overflow-hidden shadow-2xl shadow-[#6B1D3A]/15 border-4 border-[#F9EFEA]">
                <img
                  src={staffGroupImg}
                  alt="Omkar Ladies Tailors Team & Master Artisans"
                  className="w-full h-72 sm:h-96 lg:h-[420px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#241B20]/70 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="text-[11px] uppercase tracking-widest text-[#F4D58D] font-semibold">
                    Our Boutique Family
                  </span>
                  <p className="font-display text-2xl font-bold">
                    Master Cutters & Skilled Artisans
                  </p>
                </div>
              </div>
            </div>

            {/* Our Real Story */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-[#6B1D3A] font-semibold text-xs uppercase tracking-widest">
                <GiScissors className="text-[#C59B27] text-lg" />
                Our Story
              </div>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#241B20] leading-tight">
                Started With One Machine & a Promise of{" "}
                <span className="text-[#6B1D3A]">Zero Compromise</span>
              </h2>
              <p className="text-[#5E4B56] leading-relaxed text-sm sm:text-base">
                Omkar Ladies Tailors began as a humble neighborhood stitching
                studio built on a simple belief: every woman deserves clothes
                that fit her body naturally, without awkward alterations or
                uncomfortable seams.
              </p>
              <p className="text-[#5E4B56] leading-relaxed text-sm sm:text-base">
                Over the years, our small team of master cutters, hand-embroidery
                specialists, and finishing tailors has grown into a warm, trusted
                boutique where brides, working women, and families feel at home.
              </p>
              <div className="pt-2 flex items-center gap-3 text-sm font-medium text-[#6B1D3A]">
                <FaHeart className="text-[#C59B27]" />
                <span>
                  "We don't just stitch fabric — we stitch confidence for your
                  most special days."
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Real Stories Section */}
      <section className="py-16 md:py-24 bg-[#F9EFEA]/70 border-y border-[#EEDFD6]">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C2E]">
              Real Moments
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#241B20] mt-2 mb-3">
              Stories From Our <span className="text-[#6B1D3A]">Atelier</span>
            </h2>
            <p className="text-[#5E4B56] text-sm sm:text-base">
              Real experiences that shaped how we measure, cut, and care for
              every outfit.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {stories.map((item, idx) => (
              <div
                key={idx}
                className="card-3d bg-white rounded-2xl p-7 border border-[#EEDFD6] shadow-sm flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-[#F9EFEA] text-[#6B1D3A] text-xs font-semibold mb-4">
                    {item.tag}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[#241B20] mb-3">
                    {item.title}
                  </h3>
                  <p className="text-[#5E4B56] text-sm leading-relaxed">
                    {item.story}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#F4EAE4] flex items-center gap-2 text-xs text-[#A67C2E] font-semibold">
                  <GiSewingNeedle /> Omkar Ladies Tailors
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {highlights.map((item, i) => (
              <div
                key={i}
                className="card-3d bg-[#FDFBF7] rounded-2xl p-6 text-center border border-[#EEDFD6]"
              >
                <div className="w-14 h-14 rounded-2xl bg-white border border-[#EEDFD6] flex items-center justify-center mx-auto mb-4 shadow-sm">
                  {item.icon}
                </div>
                <h3 className="font-display text-2xl font-bold text-[#241B20] mb-2">
                  {item.title}
                </h3>
                <p className="text-[#5E4B56] text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 md:py-20 bg-[#FDFBF7]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#241B20] text-center mb-10">
            Why Women Choose{" "}
            <span className="text-[#6B1D3A]">Omkar Tailors</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {whyUs.map((point, i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-[#EEDFD6] shadow-sm"
              >
                <FaCheckCircle className="text-[#C59B27] shrink-0" />
                <span className="text-[#3B2C33] text-sm font-medium">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-[#6B1D3A] to-[#53152C] text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
            Come Meet Our Team in Person
          </h2>
          <p className="text-rose-100/90 mb-8 text-base sm:text-lg">
            Bring your favorite saree or dress material — we'll help you pick
            the right neckline, lining, and finish.
          </p>
          <Link
            to="/contact"
            className="inline-block px-8 py-3.5 bg-gradient-to-r from-[#C59B27] to-[#D4AF37] text-[#241B20] font-semibold rounded-full hover:brightness-105 transition-all shadow-lg"
          >
            Book a Visit / Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
};

export default About;
