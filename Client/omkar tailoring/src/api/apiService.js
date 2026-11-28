import api from "./axios";

// ============================================================================
// 1. WEB PAGES (PUBLIC) APIs — No Admin Login Required
// ============================================================================

export const webApis = {
  // --- BANNERS (Home Page Hero) ---
  // API: GET /api/banners | Fetch active hero banners
  getPublicBanners: () => api.get("/api/banners"),

  // --- GALLERY (Home & Gallery Page) ---
  // API: GET /api/gallery | Fetch active gallery photos (optional category filter)
  getPublicGallery: (category) =>
    api.get(
      category && category !== "All"
        ? `/api/gallery?category=${encodeURIComponent(category)}`
        : "/api/gallery"
    ),

  // --- REVIEWS (Home & Reviews Page) ---
  // API: GET /api/reviews | Fetch approved customer reviews
  getPublicReviews: () => api.get("/api/reviews"),

  // API: POST /api/reviews/submit | Customer submits a new review
  submitReview: (data) => api.post("/api/reviews/submit", data),

  // --- CONTACT (Contact Page) ---
  // API: POST /api/contact/submit | Customer submits an inquiry message
  submitContact: (data) => api.post("/api/contact/submit", data),

  // --- ORDER TRACKING (Track Order Page) ---
  // API: GET /api/orders/track/:orderId | Track order status by Order ID
  trackOrderById: (orderId) =>
    api.get(`/api/orders/track/${encodeURIComponent(orderId.trim())}`),

  // --- SHOP SETTINGS (Navbar, Footer, Contact, Home) ---
  // API: GET /api/settings | Fetch shop phone, address, email, hours, map
  getShopSettings: () => api.get("/api/settings"),
};

// ============================================================================
// 2. ADMIN PANEL (PROTECTED) APIs — JWT Token Required (via axios interceptor)
// ============================================================================

export const adminApis = {
  // --- AUTHENTICATION (AdminLogin) ---
  // API: POST /api/auth/login | Login admin and get JWT token
  login: (credentials) => api.post("/api/auth/login", credentials),

  // API: GET /api/auth/me | Get current logged-in admin profile
  getProfile: () => api.get("/api/auth/me"),

  // API: PUT /api/auth/change-password | Update admin password
  changePassword: (data) => api.put("/api/auth/change-password", data),

  // --- DASHBOARD OVERVIEW (AdminOverview) ---
  // API: GET /api/orders/stats/overview | Get order & revenue stats
  getOverviewStats: () => api.get("/api/orders/stats/overview"),

  // --- GALLERY MANAGEMENT (AdminGallery) ---
  // API: GET /api/gallery/admin/all | List all gallery images (active & hidden)
  getAllGallery: () => api.get("/api/gallery/admin/all"),

  // API: POST /api/gallery/upload | Upload new gallery photo (FormData)
  uploadGalleryImage: (formData) =>
    api.post("/api/gallery/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // API: PATCH /api/gallery/:id/toggle | Toggle gallery image visibility
  toggleGalleryImage: (id) => api.patch(`/api/gallery/${id}/toggle`),

  // API: PUT /api/gallery/:id | Update gallery caption/category
  updateGalleryImage: (id, data) => api.put(`/api/gallery/${id}`, data),

  // API: DELETE /api/gallery/:id | Delete gallery image from DB & Cloudinary
  deleteGalleryImage: (id) => api.delete(`/api/gallery/${id}`),

  // --- BANNER MANAGEMENT (AdminBanners) ---
  // API: GET /api/banners/admin/all | List all banners (active & hidden)
  getAllBanners: () => api.get("/api/banners/admin/all"),

  // API: POST /api/banners/upload | Upload new banner (FormData, max 5)
  uploadBanner: (formData) =>
    api.post("/api/banners/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // API: PATCH /api/banners/:id/toggle | Toggle banner active/hidden
  toggleBanner: (id) => api.patch(`/api/banners/${id}/toggle`),

  // API: PUT /api/banners/:id | Update banner title, subtitle, order
  updateBanner: (id, data) => api.put(`/api/banners/${id}`, data),

  // API: DELETE /api/banners/:id | Delete banner from DB & Cloudinary
  deleteBanner: (id) => api.delete(`/api/banners/${id}`),

  // --- REVIEW MANAGEMENT (AdminReviews) ---
  // API: GET /api/reviews/admin/all | List all reviews (supports ?page=&limit=&status=)
  getAllReviews: (params) => api.get("/api/reviews/admin/all", { params }),

  // API: GET /api/reviews/admin/pending | List only pending reviews
  getPendingReviews: () => api.get("/api/reviews/admin/pending"),

  // API: PATCH /api/reviews/:id/approve | Approve a pending review
  approveReview: (id) => api.patch(`/api/reviews/${id}/approve`),

  // API: DELETE /api/reviews/:id | Delete a review
  deleteReview: (id) => api.delete(`/api/reviews/${id}`),

  // --- INQUIRY MANAGEMENT (AdminInquiries) ---
  // API: GET /api/contact/admin/all | List all customer contact inquiries (supports ?page=&limit=)
  getAllInquiries: (params) => api.get("/api/contact/admin/all", { params }),

  // API: GET /api/contact/admin/unread-count | Count unread inquiries
  getUnreadInquiriesCount: () => api.get("/api/contact/admin/unread-count"),

  // API: PATCH /api/contact/:id/read | Mark an inquiry as read
  markInquiryRead: (id) => api.patch(`/api/contact/${id}/read`),

  // API: DELETE /api/contact/:id | Delete an inquiry
  deleteInquiry: (id) => api.delete(`/api/contact/${id}`),

  // --- CUSTOMER MANAGEMENT (AdminCustomers & AdminOrders) ---
  // API: GET /api/customers | List all customers (supports ?page=&limit=&search=)
  getAllCustomers: (params) => api.get("/api/customers", { params }),

  // API: POST /api/customers/add | Create a new customer with measurements
  addCustomer: (data) => api.post("/api/customers/add", data),

  // API: PUT /api/customers/:id | Update customer profile or measurements
  updateCustomer: (id, data) => api.put(`/api/customers/${id}`, data),

  // API: DELETE /api/customers/:id | Delete a customer
  deleteCustomer: (id) => api.delete(`/api/customers/${id}`),

  // --- ORDER MANAGEMENT (AdminOrders) ---
  // API: GET /api/orders | List all tailoring orders (supports ?page=&limit=&status=&search=&dueSoon=)
  getAllOrders: (params) =>
    typeof params === "string"
      ? api.get(`/api/orders?status=${encodeURIComponent(params)}`)
      : api.get("/api/orders", { params }),

  // API: POST /api/orders/create | Create a new tailoring order
  createOrder: (data) => api.post("/api/orders/create", data),

  // API: PATCH /api/orders/:id/status | Update order status
  updateOrderStatus: (id, status) =>
    api.patch(`/api/orders/${id}/status`, { status }),

  // API: PUT /api/orders/:id | Update full order details
  updateOrder: (id, data) => api.put(`/api/orders/${id}`, data),

  // API: DELETE /api/orders/:id | Delete an order
  deleteOrder: (id) => api.delete(`/api/orders/${id}`),

  // --- EMBROIDERY & AARI WORK MANAGEMENT (AdminEmbroidery) ---
  // API: GET /api/embroidery | List all embroidery & aari orders
  getAllEmbroidery: (params) => api.get("/api/embroidery", { params }),

  // API: POST /api/embroidery/create | Create a new embroidery/aari order
  createEmbroidery: (data) => api.post("/api/embroidery/create", data),

  // API: PATCH /api/embroidery/:id/status | Update embroidery/aari order status
  updateEmbroideryStatus: (id, status) =>
    api.patch(`/api/embroidery/${id}/status`, { status }),

  // API: PUT /api/embroidery/:id | Update full embroidery/aari order details
  updateEmbroidery: (id, data) => api.put(`/api/embroidery/${id}`, data),

  // API: DELETE /api/embroidery/:id | Delete an embroidery/aari order
  deleteEmbroidery: (id) => api.delete(`/api/embroidery/${id}`),

  // --- SHOP SETTINGS MANAGEMENT (AdminSettings) ---
  // API: GET /api/settings | Get shop settings
  getSettings: () => api.get("/api/settings"),

  // API: PUT /api/settings | Update shop phone, WhatsApp, email, address, map
  updateSettings: (data) => api.put("/api/settings", data),
};

export default { webApis, adminApis };
