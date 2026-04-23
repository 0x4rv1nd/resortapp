import axios, { AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

// ---------------------------------------------------------------------------
// Axios instance
// ---------------------------------------------------------------------------
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ---------------------------------------------------------------------------
// Token management
// ---------------------------------------------------------------------------
// Single source of truth for the bearer token used by every request.
// Client components call `setAuthToken(session.accessToken)` once on mount
// and the interceptor below attaches it automatically to every outgoing call.
let _token: string | null = null;

export function setAuthToken(token: string | null | undefined) {
  _token = token ?? null;
}

export function getAuthToken() {
  return _token;
}

// Attach the token to every outgoing request when present.
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (_token) {
    config.headers = config.headers ?? {};
    config.headers['Authorization'] = `Bearer ${_token}`;
  }
  return config;
});

// Handle unauthorized responses globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token and handle redirect if needed
      // Note: In Next.js, we usually want the page-level logic to handle this, 
      // but a global logout/refresh trigger can be helpful.
      console.error('Unauthorized request - token may be expired');
    }
    return Promise.reject(error);
  }
);

// ---------------------------------------------------------------------------
// Response Interceptor for 401 & Token Refresh
// ---------------------------------------------------------------------------

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string | null) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// This will be set by TokenSync.tsx
let _onTokenRefresh: (() => Promise<string | null>) | null = null;

export function registerRefreshHandler(handler: () => Promise<string | null>) {
  _onTokenRefresh = handler;
}

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // If error is 401 and not already retrying
    if (error.response?.status === 401 && !originalRequest?._retry) {
      if (isRefreshing) {
        return new Promise<string | null>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers['Authorization'] = `Bearer ${token}`;
            }
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        if (_onTokenRefresh) {
          const newToken = await _onTokenRefresh();
          if (newToken) {
            setAuthToken(newToken);
            processQueue(null, newToken);
            if (originalRequest.headers) {
              originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
            }
            return api(originalRequest);
          }
        }
        
        processQueue(new Error('Refresh failed'), null);
        return Promise.reject(error);
      } catch (refreshError) {
        processQueue(refreshError, null);
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ---------------------------------------------------------------------------
// API helpers
// ---------------------------------------------------------------------------

// Auth APIs
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  refresh: (refreshToken?: string) => api.post('/auth/refresh', { refreshToken }),
  forgotPassword: (data: { email: string }) => api.post('/auth/forgot-password', data),
  resetPassword: (data: { email: string; otp: string; password: string }) =>
    api.post('/auth/reset-password', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post('/auth/change-password', data),
  profile: () => api.get('/auth/profile'),
  updateProfile: (data: { name?: string; phone?: string; avatar?: string }) => 
    api.put('/auth/profile', data),
};

// Resort APIs
export const resortAPI = {
  getAll: (params?: Record<string, any>) => api.get('/resorts', { params: params || {} }),
  getById: (id: string) => api.get(`/resorts/${id}`),
  create: (data: any) => api.post('/resorts', data),
  update: (id: string, data: any) => api.put(`/resorts/${id}`, data),
  delete: (id: string) => api.delete(`/resorts/${id}`),
  getFilters: () => api.get('/resorts/filters'),
  verify: (id: string, status: 'approved' | 'rejected') => api.patch(`/resorts/${id}/verify`, { status }),
  uploadImages: (formData: FormData, onUploadProgress?: (progressEvent: any) => void) => 
    api.post('/resorts/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress
    }),
};

// Booking APIs
export const bookingAPI = {
  create: (data: any) => api.post('/bookings', data),
  getAll: () => api.get('/bookings'),
  getById: (id: string) => api.get(`/bookings/${id}`),
  cancel: (id: string) => api.patch(`/bookings/${id}/cancel`, {}),
  // Owner/Manager bookings - uses backend /bookings/resort-owner/all
  getAllOwner: (viewAs?: string) => api.get('/bookings/resort-owner/all', { params: viewAs ? { viewAs } : {} }),
  updateStatus: (id: string, status: string) =>
    api.patch(`/bookings/${id}/status`, { status }),
  checkIn: (id: string) => api.patch(`/bookings/${id}/check-in`, {}),
  checkOut: (id: string) => api.patch(`/bookings/${id}/check-out`, {}),
  getAllAdmin: (params?: Record<string, any>) => api.get('/admin/bookings', { params: params || {} }),
};

// Room APIs
export const roomAPI = {
  getAllByResort: (resortId: string) => api.get(`/rooms/resort/${resortId}`),
  getById: (id: string) => api.get(`/rooms/${id}`),
  create: (data: any) => api.post('/rooms', data),
  update: (id: string, data: any) => api.put(`/rooms/${id}`, data),
  delete: (id: string) => api.delete(`/rooms/${id}`),
};

// Payment APIs (Razorpay)
export const paymentAPI = {
  createOrder: (data: { amount: number; currency?: string; bookingId?: string }) =>
    api.post('/payments/create-order', data),
  verify: (data: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) =>
    api.post('/payments/verify', data),
};

// Review APIs
export const reviewAPI = {
  getResortReviews: (resortId: string) => api.get(`/reviews/resort/${resortId}`),
  getAll: () => api.get('/reviews'),
  addReview: (data: any) => api.post('/reviews', data),
  delete: (id: string) => api.delete(`/reviews/${id}`),
};

// Management APIs
export const managementAPI = {
  getResorts: () => api.get('/management/resorts'),
  getInventory: (resortId: string) => api.get(`/management/resorts/${resortId}/inventory`),
  getBookings: () => api.get('/management/bookings'),
};

// Chat APIs
export const chatAPI = {
  getInbox: () => api.get('/chat/inbox'),
  getConversations: (userId: string) => api.get(`/chat/conversations/${userId}`),
  sendMessage: (data: { to: string; content: string; bookingId?: string }) =>
    api.post('/chat/send', data),
};

// Dashboard APIs
export const dashboardAPI = {
  getSuperAdminStats: () => api.get('/dashboard/super-admin'),
  getPropertyOwnerStats: () => api.get('/dashboard/property-owner'),
  getManagerStats: (resortId: string) => api.get(`/dashboard/manager/${resortId}`),
  getAuditLogs: (params?: Record<string, any>) => api.get('/superadmin/logs', { params: params || {} }),
  getMessages: (params?: Record<string, any>) => api.get('/superadmin/messages', { params: params || {} }),
  getDetailedBooking: (id: string) => api.get(`/bookings/${id}`),
};

// Manager APIs
export const managerAPI = {
  getManagers: (resortId: string) => api.get(`/managers/resort/${resortId}`),
  getAvailableManagers: () => api.get('/managers/available'),
  assignManager: (data: { userId?: string; userEmail?: string; resortId: string; role?: string }) => api.post('/managers/assign', data),
  removeManager: (managerId: string, resortId: string) => api.delete(`/managers/${managerId}?resortId=${resortId}`),
  updateManager: (managerId: string, data: { role?: string; permissions?: string[] }) => api.put(`/managers/${managerId}`, data),
  getMyResorts: (viewAs?: string) => api.get('/managers/my-resorts', { params: viewAs ? { viewAs } : {} }),
  getOwnerManagers: () => api.get('/managers/owner'),
  searchUser: (query: string) => api.get(`/users/search?q=${encodeURIComponent(query)}`),
};

// User APIs (Super Admin / Resort Owner)
export const userAPI = {
  getAll: (params?: Record<string, any>) => api.get('/users', { params: params || {} }),
  create: (data: any) => api.post('/users', data),
  getById: (id: string) => api.get(`/users/${id}`),
  update: (id: string, data: any) => api.put(`/users/${id}`, data),
  toggleStatus: (id: string, isActive: boolean) => api.put(`/users/${id}`, { isActive }),
  delete: (id: string) => api.delete(`/users/${id}`),
  getWishlist: () => api.get('/users/wishlist'),
  toggleWishlist: (resortId: string) => api.post(`/users/wishlist/toggle/${resortId}`),
};

// Master Data APIs
export const masterDataAPI = {
  getAll: () => api.get('/masterdata'),
  getByName: (name: string) => api.get(`/masterdata/${name}`),
  update: (data: any) => api.put('/masterdata', data),
};

// Notification APIs
export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  markAsRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
};

// Analytics APIs
export const analyticsAPI = {
  getPageViews: (params?: { startDate?: string; endDate?: string; path?: string; limit?: number; page?: number }) => 
    api.get('/analytics-v2/page-views', { params }),
  getStats: (days?: number) => api.get('/analytics-v2/stats', { params: { days } }),
  getUserActivity: (userId: string) => api.get(`/analytics-v2/user/${userId}`),
};
