// src/routes/productRoutes.js
const router     = require("express").Router();
const productCtrl = require("../controllers/productController");

router.get("/",    productCtrl.getProducts);
router.get("/:id", productCtrl.getProductById);

module.exports = router;
