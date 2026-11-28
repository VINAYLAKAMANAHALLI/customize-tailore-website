import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaTimes } from "react-icons/fa";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const Gallery = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [lightboxImage, setLightboxImage] = useState(null);

  const categories = [
    "All",
    "Blouse",
    "Bridal",
    "Kurti",
    "Salwar Suit",
    "Lehenga",
    "Saree",
    "Gown",
    "Other",
  ];

  useEffect(() => {
    const fetchImages = async () => {
      try {
        setLoading(true);
        const url =
          activeCategory === "All"
            ? `${API}/api/gallery`
            : `${API}/api/gallery?category=${encodeURIComponent(activeCategory)}`;

        const res = await axios.get(url);
        setImages(res.data);
      } catch (error) {
        if (import.meta.env.DEV) {
          console.error("Error fetching gallery:", error);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchImages();
  }, [activeCategory]);

  return (
    <div className="bg-[#FDFBF7] min-h-screen">
      {/* Light Rich Header */}
      <section className="relative bg-gradient-to-br from-[#F9EFEA] via-[#FDFBF7] to-[#F4E6DC] py-16 md:py-24 border-b border-[#EEDFD6] overflow-hidden">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fade-up">
          <span className="inline-block px-4 py-1.5 rounded-full bg-white border border-[#E6D4CA] text-[#6B1D3A] text-xs font-semibold uppercase tracking-widest mb-4 shadow-sm">
            Ladies Couture Lookbook
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#241B20] mb-4">
            Our Design <span className="text-[#6B1D3A]">Gallery</span>
          </h1>
          <p className="text-[#5E4B56] max-w-2xl mx-auto text-base sm:text-lg">
            Explore our custom-stitched bridal blouses, designer kurtis, salwar suits,
            lehengas, and intricate handwork crafted for every occasion.
          </p>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-14 md:py-20">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category Filters */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5 mb-12">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  activeCategory === cat
                    ? "bg-[#6B1D3A] text-white shadow-md shadow-[#6B1D3A]/20"
                    : "bg-white text-[#4A3842] hover:bg-[#F9EFEA] border border-[#E6D4CA]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block w-10 h-10 border-4 border-[#6B1D3A] border-t-transparent rounded-full animate-spin" />
              <p className="text-[#5E4B56] mt-4 text-sm">Loading gallery...</p>
            </div>
          ) : images.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-[#EEDFD6] max-w-xl mx-auto p-8">
              <p className="text-[#5E4B56] text-lg">
                No designs in this category yet. Check back soon!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-6">
              {images.map((img) => (
                <div
                  key={img._id}
                  onClick={() => setLightboxImage(img)}
                  className="card-3d relative group overflow-hidden rounded-2xl aspect-square cursor-pointer bg-white border border-[#EEDFD6] shadow-sm"
                >
                  <img
                    src={img.imageUrl}
                    alt={img.caption || "Gallery image"}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#241B20]/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
                    <div className="p-4">
                      {img.caption && (
                        <p className="text-white text-sm font-medium">
                          {img.caption}
                        </p>
                      )}
                      <span className="text-[#F4D58D] text-xs font-semibold uppercase tracking-wider">
                        {img.category}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 bg-[#1B1217]/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button
            onClick={() => setLightboxImage(null)}
            className="absolute top-6 right-6 text-white hover:text-[#F4D58D] transition-colors"
            aria-label="Close"
          >
            <FaTimes size={28} />
          </button>
          <img
            src={lightboxImage.imageUrl}
            alt={lightboxImage.caption || "Gallery"}
            className="max-w-full max-h-[82vh] object-contain rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          {lightboxImage.caption && (
            <p className="mt-4 text-white text-center text-base sm:text-lg font-medium">
              {lightboxImage.caption}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default Gallery;
