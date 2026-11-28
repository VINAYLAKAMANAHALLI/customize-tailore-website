import React, { useState, useEffect } from "react";
import { FaTimes } from "react-icons/fa";
import { webApis } from "../api/apiService";
import PageHeader from "../components/common/PageHeader";
import LoadingSpinner from "../components/common/LoadingSpinner";
import EmptyState from "../components/common/EmptyState";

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
        const res = await webApis.getPublicGallery(activeCategory);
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
    <div className="bg-ivory min-h-screen">
      <PageHeader
        badge="Ladies Couture Lookbook"
        title="Our Design"
        highlight="Gallery"
        subtitle="Explore our custom-stitched bridal blouses, designer kurtis, salwar suits, lehengas, and intricate handwork crafted for every occasion."
      />

      <section className="py-14 md:py-20">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5 mb-12">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  activeCategory === cat
                    ? "bg-primary text-white shadow-md"
                    : "bg-white text-body hover:bg-blush border border-border-strong"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <LoadingSpinner message="Loading gallery..." />
          ) : images.length === 0 ? (
            <EmptyState message="No designs in this category yet. Check back soon!" />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-6">
              {images.map((img) => (
                <div
                  key={img._id}
                  onClick={() => setLightboxImage(img)}
                  className="card-3d relative group overflow-hidden rounded-2xl aspect-square cursor-pointer bg-white border border-border-theme shadow-sm"
                >
                  <img
                    src={img.imageUrl}
                    alt={img.caption || "Gallery image"}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
                    <div className="p-4">
                      {img.caption && (
                        <p className="text-white text-sm font-medium">
                          {img.caption}
                        </p>
                      )}
                      <span className="text-gold-soft text-xs font-semibold uppercase tracking-wider">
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

      {lightboxImage && (
        <div
          className="fixed inset-0 bg-ink/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button
            onClick={() => setLightboxImage(null)}
            className="absolute top-6 right-6 text-white hover:text-gold-soft transition-colors"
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
