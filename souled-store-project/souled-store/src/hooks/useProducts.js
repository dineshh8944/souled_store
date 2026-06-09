// src/hooks/useProducts.js
import { useState, useEffect, useCallback } from "react";
import { productAPI } from "../services/api";
import { products as staticProducts } from "../data/products";

/**
 * Loads products from the backend API.
 * Falls back to the static products.js if the API is unreachable
 * (keeps the app usable during development without a running backend).
 */
export const useProducts = (params = {}) => {
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [pagination, setPagination] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await productAPI.getAll(params);
      setProducts(data.data.products || []);
      setPagination(data.data.pagination || null);
    } catch (err) {
      console.warn("API unavailable — using static product data:", err.message);
      // Graceful fallback: filter static data by category if provided
      let fallback = staticProducts;
      if (params.category && params.category !== "all") {
        fallback = staticProducts.filter((p) => p.category === params.category);
      }
      if (params.search) {
        const q = params.search.toLowerCase();
        fallback = fallback.filter(
          (p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
        );
      }
      setProducts(fallback);
      setError(null); // don't show error when fallback works
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.category, params.search, params.sort, params.page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return { products, loading, error, pagination, refetch: fetchProducts };
};
