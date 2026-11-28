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
    fetchImages();
  }, [activeCategory]);

  const fetchImages = async () => {
    try {
      setLoading(true);
      const url =
        activeCategory === "All"
          ? `${API}/api/gallery`
          : `${API}/api/gallery?category=${activeCategory}`;

      const res = await axios.get(url);
      setImages(res.data);
    } catch (error) {
      console.error("Error fetching gallery:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-900 to-indigo-900 py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Our <span className="text-amber-400">Gallery</span>
          </h1>
          <p className="text-gray-300 max-w-2xl mx-auto text-lg">
            Browse through our collection of custom-tailored ladies blouses, bridal wear, kurtis, and ethnic outfits.
          </p>
        </div>
      </section>

      {/* Gallery */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category Filters */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  activeCategory === cat
                    ? "bg-amber-500 text-slate-900 shadow-md"
                    : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Loading */}
          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-500 mt-4">Loading gallery...</p>
            </div>
          ) : images.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 text-lg">
                No images in this category yet. Check back soon!
              </p>
            </div>
          ) : (
            /* Image Grid */
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((img) => (
                <div
                  key={img._id}
                  onClick={() => setLightboxImage(img)}
                  className="relative group overflow-hidden rounded-xl aspect-square cursor-pointer"
                >
                  <img
                    src={img.imageUrl}
                    alt={img.caption || "Gallery image"}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      {img.caption && (
                        <p className="text-white text-sm font-medium">
                          {img.caption}
                        </p>
                      )}
                      <span className="text-amber-400 text-xs">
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
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button
            onClick={() => setLightboxImage(null)}
            className="absolute top-6 right-6 text-white hover:text-amber-400 transition-colors"
          >
            <FaTimes size={28} />
          </button>
          <img
            src={lightboxImage.imageUrl}
            alt={lightboxImage.caption || "Gallery"}
            className="max-w-full max-h-[85vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
          {lightboxImage.caption && (
            <p className="absolute bottom-6 text-white text-center text-lg">
              {lightboxImage.caption}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default Gallery;
