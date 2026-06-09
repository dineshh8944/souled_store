// src/services/api.js
// Central API client — handles base URL, auth headers, token refresh, errors.
// NO design changes. All components import from here instead of using fetch directly.

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

// ── Token storage (in-memory for XSS safety; refresh token lives in httpOnly cookie) ──
let accessToken = null;
let isRefreshing = false;
let refreshQueue = []; // queue failed requests while refreshing

const setAccessToken = (token) => { accessToken = token; };
const clearAccessToken = () => { accessToken = null; };
const getAccessToken = () => accessToken;

// ── Process queue after token refresh ────────────────────────────────────────
const processQueue = (error, token = null) => {
  refreshQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  refreshQueue = [];
};

// ── Core fetch wrapper ────────────────────────────────────────────────────────
const request = async (endpoint, options = {}, retry = true) => {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  const config = {
    ...options,
    headers,
    credentials: "include", // send httpOnly cookie for refresh
  };

  const res = await fetch(`${BASE_URL}${endpoint}`, config);

  // Token expired → try refresh once
  if (res.status === 401 && retry) {
    if (isRefreshing) {
      // Queue this request until refresh completes
      return new Promise((resolve, reject) => {
        refreshQueue.push({ resolve, reject });
      }).then((newToken) => {
        headers["Authorization"] = `Bearer ${newToken}`;
        return fetch(`${BASE_URL}${endpoint}`, { ...config, headers });
      }).then((r) => r.json());
    }

    isRefreshing = true;
    try {
      const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (!refreshRes.ok) throw new Error("Refresh failed");
      const refreshData = await refreshRes.json();
      const newToken = refreshData.data?.accessToken;
      setAccessToken(newToken);
      processQueue(null, newToken);
      // Retry original request with new token
      headers["Authorization"] = `Bearer ${newToken}`;
      const retryRes = await fetch(`${BASE_URL}${endpoint}`, { ...config, headers });
      return retryRes.json();
    } catch (err) {
      processQueue(err);
      clearAccessToken();
      // Dispatch custom event so AuthContext can react
      window.dispatchEvent(new Event("auth:logout"));
      throw err;
    } finally {
      isRefreshing = false;
    }
  }

  const data = await res.json();
  if (!res.ok) {
    const error = new Error(data.message || "Request failed");
    error.status = res.status;
    error.errors = data.errors;
    throw error;
  }
  return data;
};

// ── Convenience methods ───────────────────────────────────────────────────────
const get    = (url, opts = {}) => request(url, { method: "GET", ...opts });
const post   = (url, body, opts = {}) => request(url, { method: "POST",  body: JSON.stringify(body), ...opts });
const put    = (url, body, opts = {}) => request(url, { method: "PUT",   body: JSON.stringify(body), ...opts });
const del    = (url, opts = {}) => request(url, { method: "DELETE", ...opts });

// ══════════════════════════════════════════════════════════════════════════════
//  AUTH
// ══════════════════════════════════════════════════════════════════════════════
export const authAPI = {
  register: (data) => post("/auth/register", data),
  login:    (data) => post("/auth/login", data),
  logout:   ()     => post("/auth/logout", {}),
  refresh:  ()     => post("/auth/refresh", {}),
  me:       ()     => get("/auth/me"),
};

// ══════════════════════════════════════════════════════════════════════════════
//  PRODUCTS
// ══════════════════════════════════════════════════════════════════════════════
export const productAPI = {
  getAll:  (params = {}) => {
    const query = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""))
    ).toString();
    return get(`/products${query ? `?${query}` : ""}`);
  },
  getById: (id) => get(`/products/${id}`),
};

// ══════════════════════════════════════════════════════════════════════════════
//  USER
// ══════════════════════════════════════════════════════════════════════════════
export const userAPI = {
  getProfile:        ()       => get("/user/profile"),
  updateProfile:     (data)   => put("/user/profile", data),
  changePassword:    (data)   => put("/user/change-password", data),
  getAddresses:      ()       => get("/user/addresses"),
  addAddress:        (data)   => post("/user/addresses", data),
  updateAddress:     (id, d)  => put(`/user/addresses/${id}`, d),
  deleteAddress:     (id)     => del(`/user/addresses/${id}`),
  getWishlist:       ()       => get("/user/wishlist"),
  syncWishlist:      (list)   => post("/user/wishlist/sync", { wishlist: list }),
  toggleWishlistItem:(id)     => post("/user/wishlist/toggle", { productId: id }),
};

// ══════════════════════════════════════════════════════════════════════════════
//  ORDERS
// ══════════════════════════════════════════════════════════════════════════════
export const orderAPI = {
  place:   (data)    => post("/orders", data),
  getAll:  ()        => get("/orders"),
  getById: (orderId) => get(`/orders/${orderId}`),
};

export { setAccessToken, clearAccessToken, getAccessToken };
