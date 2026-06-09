// src/controllers/orderController.js
const Order   = require("../models/Order");
const Product = require("../models/Product");
const { sendSuccess, sendError } = require("../utils/response");

// ─── POST /api/orders ─────────────────────────────────────────────────────────
// Body matches what CheckoutPayment.js sends after "Place Order"
exports.placeOrder = async (req, res, next) => {
  try {
    const { items, address, payment } = req.body;

    if (!items?.length)   return sendError(res, "Cart is empty.", 400);
    if (!address)         return sendError(res, "Delivery address required.", 400);
    if (!payment?.method) return sendError(res, "Payment method required.", 400);

    // Validate products exist & recalculate prices server-side (never trust client totals)
    const productIds  = items.map((i) => Number(i.productId));
    const dbProducts  = await Product.find({ id: { $in: productIds } }).lean();
    const productMap  = Object.fromEntries(dbProducts.map((p) => [p.id, p]));

    const enrichedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const dbProd = productMap[Number(item.productId)];
      if (!dbProd) return sendError(res, `Product ${item.productId} not found.`, 400);
      if (!dbProd.inStock) return sendError(res, `${dbProd.name} is out of stock.`, 400);
      if (!dbProd.sizes.includes(item.selectedSize)) {
        return sendError(res, `Size ${item.selectedSize} unavailable for ${dbProd.name}.`, 400);
      }

      const qty = Math.max(1, Math.min(Number(item.qty) || 1, 10));
      subtotal += dbProd.price * qty;

      enrichedItems.push({
        productId:    dbProd.id,
        name:         dbProd.name,
        brand:        dbProd.brand,
        img:          dbProd.img,
        price:        dbProd.price,   // authoritative server price
        mrp:          dbProd.mrp,
        qty,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor || dbProd.colors[0] || "",
      });
    }

    const memberSavings = Math.round(subtotal * 0.09);
    const shipping      = subtotal > 445 ? 0 : 50;
    const total         = subtotal - memberSavings + shipping;

    const order = await Order.create({
      user:    req.user._id,
      items:   enrichedItems,
      address: {
        name:     address.name,
        phone:    address.phone,
        pincode:  address.pincode,
        address:  address.address,
        locality: address.locality || "",
        city:     address.city,
        state:    address.state,
        type:     address.type || "Home",
      },
      payment: {
        method: payment.method,
        status: payment.method === "cod" ? "pending" : "paid",
      },
      pricing: { subtotal, memberSavings, shipping, total },
      status:  "confirmed",
    });

    return sendSuccess(res, { orderId: order.orderId, order }, "Order placed successfully.", 201);
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/orders ──────────────────────────────────────────────────────────
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    return sendSuccess(res, { orders });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/orders/:orderId ─────────────────────────────────────────────────
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      orderId: req.params.orderId,
      user:    req.user._id, // ensures users can only view their own orders
    }).lean();

    if (!order) return sendError(res, "Order not found.", 404);
    return sendSuccess(res, { order });
  } catch (err) {
    next(err);
  }
};
