import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { FaStar, FaQuoteLeft } from "react-icons/fa";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const PHONE_REGEX = /^[6-9]\d{9}$/;

const cleanPhone = (value = "") => {
  const digits = String(value).replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
};

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    rating: 5,
    reviewText: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const res = await axios.get(`${API}/api/reviews`);
      setReviews(res.data);
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("Error fetching reviews:", error);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    const name = form.customerName.trim();
    const phone = cleanPhone(form.phone);
    const rating = Number(form.rating);
    const text = form.reviewText.trim();

    if (name.length < 2) {
      nextErrors.customerName = "Name must be at least 2 characters";
    }
    if (!PHONE_REGEX.test(phone)) {
      nextErrors.phone = "Enter a valid 10-digit mobile number";
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      nextErrors.rating = "Rating must be between 1 and 5";
    }
    if (text.length < 10) {
      nextErrors.reviewText = "Review must be at least 10 characters";
    } else if (text.length > 500) {
      nextErrors.reviewText = "Review cannot exceed 500 characters";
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
      setSubmitting(true);
      await axios.post(`${API}/api/reviews/submit`, {
        customerName: form.customerName.trim(),
        phone: cleanPhone(form.phone),
        rating: Number(form.rating),
        reviewText: form.reviewText.trim(),
      });
      toast.success("Review submitted! It will appear after admin approval.");
      setForm({ customerName: "", phone: "", rating: 5, reviewText: "" });
      setErrors({});
      setShowForm(false);
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("Review submit error:", error);
      }
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FDFBF7] min-h-screen">
      {/* Header */}
      <section className="bg-gradient-to-br from-[#F9EFEA] via-[#FDFBF7] to-[#F4E6DC] py-16 md:py-24 border-b border-[#EEDFD6]">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 text-center animate-fade-up">
          <span className="inline-block px-4 py-1.5 rounded-full bg-white border border-[#E6D4CA] text-[#6B1D3A] text-xs font-semibold uppercase tracking-widest mb-4 shadow-sm">
            Client Love
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#241B20] mb-4">
            Customer <span className="text-[#6B1D3A]">Reviews</span>
          </h1>
          <p className="text-[#5E4B56] max-w-2xl mx-auto text-base sm:text-lg">
            Stories and feedback from women who trust us with their everyday
            and bridal outfits.
          </p>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-7 py-3 bg-[#6B1D3A] text-white font-semibold rounded-full hover:bg-[#53152C] transition-all shadow-md"
            >
              {showForm ? "Close Form" : "✍️ Share Your Review"}
            </button>
          </div>

          {showForm && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-[#EEDFD6] mb-12 max-w-xl mx-auto animate-fade-up">
              <h3 className="font-display text-2xl font-bold text-[#241B20] mb-5">
                Share Your Experience
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#3B2C33] mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    name="customerName"
                    value={form.customerName}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className={`w-full px-4 py-3 rounded-xl border bg-[#FDFBF7] focus:ring-2 focus:ring-[#6B1D3A] focus:border-transparent outline-none ${
                      errors.customerName ? "border-red-500" : "border-[#E6D4CA]"
                    }`}
                  />
                  {errors.customerName && (
                    <p className="text-xs text-red-600 mt-1">{errors.customerName}</p>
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
                    className={`w-full px-4 py-3 rounded-xl border bg-[#FDFBF7] focus:ring-2 focus:ring-[#6B1D3A] focus:border-transparent outline-none ${
                      errors.phone ? "border-red-500" : "border-[#E6D4CA]"
                    }`}
                  />
                  {errors.phone && (
                    <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#3B2C33] mb-1">
                    Rating
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setForm({ ...form, rating: star })}
                        className="transition-transform hover:scale-110"
                      >
                        <FaStar
                          size={28}
                          className={
                            star <= form.rating
                              ? "text-[#C59B27]"
                              : "text-gray-300"
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#3B2C33] mb-1">
                    Your Review
                  </label>
                  <textarea
                    name="reviewText"
                    value={form.reviewText}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Tell us about your fitting and stitching experience..."
                    maxLength={500}
                    className={`w-full px-4 py-3 rounded-xl border bg-[#FDFBF7] focus:ring-2 focus:ring-[#6B1D3A] focus:border-transparent outline-none resize-none ${
                      errors.reviewText ? "border-red-500" : "border-[#E6D4CA]"
                    }`}
                  />
                  <div className="flex justify-between items-center mt-1">
                    {errors.reviewText ? (
                      <p className="text-xs text-red-600">{errors.reviewText}</p>
                    ) : (
                      <span />
                    )}
                    <p className="text-xs text-[#7A6671]">
                      {form.reviewText.length}/500
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-[#6B1D3A] text-white font-semibold rounded-xl hover:bg-[#53152C] transition-all disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            </div>
          )}

          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block w-10 h-10 border-4 border-[#6B1D3A] border-t-transparent rounded-full animate-spin" />
              <p className="text-[#5E4B56] mt-4 text-sm">Loading reviews...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-[#EEDFD6] max-w-xl mx-auto p-8">
              <p className="text-[#5E4B56] text-lg">
                No reviews yet. Be the first to share your experience!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.map((review) => (
                <div
                  key={review._id}
                  className="card-3d bg-white rounded-2xl p-6 shadow-sm border border-[#EEDFD6] flex flex-col justify-between"
                >
                  <div>
                    <FaQuoteLeft className="text-[#C59B27] text-xl mb-3" />
                    <p className="text-[#4A3842] text-sm leading-relaxed mb-4">
                      "{review.reviewText}"
                    </p>
                  </div>
                  <div>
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
                    <p className="text-[#7A6671] text-xs">
                      {new Date(review.createdAt).toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Reviews;
