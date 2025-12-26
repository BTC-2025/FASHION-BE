const Product = require("../models/Product");
const OrderItem = require("../models/OrderItem");
const Order = require("../models/Order"); // ✅ added import
const Review = require("../models/Review");

// ✅ Add or update review
const addReview = async (req, res) => {
  try {
    const { productId, rating, comment, orderItemId } = req.body;
    const userId = req.user.id;

    // ✅ Ensure the user actually purchased this product
    const purchased = await OrderItem.findOne({
      where: { id: orderItemId, productId },
      include: [
        {
          model: Order,
          where: { userId },
        },
      ],
    });

    if (!purchased) {
      return res
        .status(403)
        .json({ error: "You can only review purchased products." });
    }

    // ✅ Create or update review (unique per user per product)
    const [review, created] = await Review.upsert(
      { productId, userId, rating, comment, orderItemId },
      { returning: true }
    );

    // ✅ Recalculate product average rating
    const reviews = await Review.findAll({ where: { productId } });
    const avgRating =
      reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    await Product.update(
      { averageRating: avgRating },
      { where: { id: productId } }
    );

    res.json({
      message: created ? "Review added successfully" : "Review updated successfully",
      review,
      averageRating: avgRating.toFixed(1),
    });
  } catch (err) {
    console.error("[REVIEW ERROR]", err);
    res.status(500).json({ error: "Failed to add review" });
  }
};

// ✅ Get all reviews for a product
const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const reviews = await Review.findAll({
      where: { productId },
      include: [
        {
          association: "User", // ensure you have Review.belongsTo(User)
          attributes: ["id", "name", "email"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.json(reviews);
  } catch (err) {
    console.error("[FETCH REVIEWS ERROR]", err);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
};

const editReview = async (req,res) =>{
  try{
    const {reviewId} = req.params
    const userId = req.user.id
    const {rating,comment} = req.body

    const review = await Review.findOne({where:{id:reviewId,userId}})
    if(!review){
      return res.status(404).json({error:"Review not found"})
    }

    review.rating = rating || review.rating
    review.comment = comment || review.comment
    await review.save()

    const averageReviews = await Review.findAll({where:{productId:review.productId}})
    const avgRating = averageReviews.reduce((sum,r)=>sum + r.rating,0) / averageReviews.length
    
    await Product.update({averageRating:avgRating},{where:{id:review.productId}})
    return res.status(200).json({message:"Review updated successfully",review})

  }catch(err){
    console.error("error in editing review")
    return res.status(500).json({error:"Failed to edit review"})
  }
}


module.exports = { addReview, getProductReviews,editReview };