// src/controllers/productController.js
const Product = require("../models/Product");
const { sendSuccess, sendError } = require("../utils/response");

// ─── GET /api/products ────────────────────────────────────────────────────────
// Supports: ?category=tshirts&search=naruto&sort=price_asc&page=1&limit=20
exports.getProducts = async (req, res, next) => {
  try {
    const {
      category,
      search,
      sort = "id_asc",
      page = 1,
      limit = 20,
    } = req.query;

    const filter = { inStock: true };

    if (category && category !== "all") {
      filter.category = category;
    }

    if (search) {
      filter.$text = { $search: search };
    }

    const sortMap = {
      price_asc:    { price: 1 },
      price_desc:   { price: -1 },
      rating_desc:  { rating: -1 },
      newest:       { createdAt: -1 },
      id_asc:       { id: 1 },
    };
    const sortQuery = sortMap[sort] || { id: 1 };

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(filter);

    const products = await Product.find(filter)
      .sort(sortQuery)
      .skip(skip)
      .limit(Number(limit))
      .lean();

    return sendSuccess(res, {
      products,
      pagination: {
        total,
        page:       Number(page),
        limit:      Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/products/:id ────────────────────────────────────────────────────
exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findOne({ id: Number(req.params.id) }).lean();
    if (!product) return sendError(res, "Product not found.", 404);
    return sendSuccess(res, { product });
  } catch (err) {
    next(err);
  }
};
