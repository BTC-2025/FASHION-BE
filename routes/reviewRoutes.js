const express = require("express");
const router = express.Router();
const {addReview,getProductReviews, editReview} = require("../controllers/reviewController");
const {authenticateUser} = require("../middleware/auth")

router.post("/add",authenticateUser,addReview)
router.get("/product/:productId",authenticateUser,getProductReviews)
router.put("/edit/:reviewId",authenticateUser,editReview)

module.exports = router