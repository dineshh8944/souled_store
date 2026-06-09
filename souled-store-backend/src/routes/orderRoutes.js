// src/routes/orderRoutes.js
const router    = require("express").Router();
const orderCtrl  = require("../controllers/orderController");
const { protect } = require("../middleware/auth");

router.use(protect);

router.post("/",              orderCtrl.placeOrder);
router.get("/",               orderCtrl.getMyOrders);
router.get("/:orderId",       orderCtrl.getOrderById);

module.exports = router;
