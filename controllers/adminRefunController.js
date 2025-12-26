const Refund = require('../models/Refund');
const OrderItem = require('../models/OrderItem');
const Order = require('../models/Order')
const ReturnRequest = require('../models/ReturnRequest')
const User = require('../models/User')
const {sequelize} = require('../config/database')

// Cashfree Refund Webhook
const handleCashfreeRefundWebhook = async(req,res) => {
  try {
    if(!res.headersSent) res.status(200).send("OK");

    const eventType = req.body.type;
    const data = req.body.data;

    const refund = await Refund.findOne({ where:{ referenceId:data.reference_id }});
    if(!refund) return console.warn("Refund not found for webhook");

    if(eventType==="REFUND_PROCESSED") {
      refund.status="processed";
      await refund.save();
      await OrderItem.update({ returnStatus:"refunded" },{where:{id:refund.orderItemId}});
    } else if(eventType==="REFUND_FAILED") {
      refund.status="failed";
      await refund.save();
    }
  } catch(err) {
    console.error(err);
  }
};

// Get all refunds
// const getAllRefunds = async(req,res) => {
//   try {
//     const refunds = await Refund.findAll({ order:[['createdAt','DESC']] });
//         res.status(200).json(refunds);
//         // console.log(refunds)
//   } catch (err) {
//     console.error("❌ Error fetching refunds:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// };

const getAllRefunds = async (req, res) => {
  try {
    const refunds = await Refund.findAll({
      order: [["createdAt", "DESC"]],
      include: [
        {
          model: ReturnRequest,
          include: [
            {
              model: Order,
              attributes: ["id", "orderNumber", "status", "totalAmount", "createdAt"],
            },
            {
              model: OrderItem,
              attributes: ["id", "productId", "quantity", "selectedSize", "priceAtPurchase"],
            },
            {
              model: User,
              attributes: ["id", "name", "email"],
            },
          ],
        },
      ],
    });

    res.status(200).json(refunds);
  } catch (err) {
    console.error("❌ Error fetching refunds:", err);
    res.status(500).json({ error: "Server error" });
  }
};


// Get refund by user
// const getRefundsByUser = async (req, res) => {
//   try {
//     const userId = req.user.id;
//     const refunds = await Refund.findAll({ where: { userId }, order: [['createdAt', 'DESC']] });
//     res.status(200).json(refunds);
//   } catch (err) {
//     console.error("❌ Error fetching user refunds:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// };

const getRefundsByUser = async (req, res) => {
  try {
    const userId = req.user.id; // Assuming authentication middleware sets req.user

    const refunds = await Refund.findAll({
      order: [["createdAt", "DESC"]],
      include: [
        {
          model: ReturnRequest,
          where: { userId },
          attributes: ["id", "reason", "status", "orderId", "orderItemId"],
          include: [
            {
              model: Order,
              attributes: ["id", "orderNumber", "status", "totalAmount"],
            },
            {
              model: OrderItem,
              attributes: ["id", "productId", "quantity", "selectedSize", "priceAtPurchase"],
            },
          ],
        },
      ],
    });

    res.status(200).json(refunds);
  } catch (err) {
    console.error("❌ Error fetching user refunds:", err);
    res.status(500).json({ error: "Server error" });
  }
};


// const markRefundProcessed = async (req, res) => {
//   const transaction = await sequelize.transaction();

//   try {
//     const { refundId } = req.params;

//     // 1️⃣ Fetch refund with its ReturnRequest and Order
//     const refund = await Refund.findByPk(refundId, {
//       include: {
//         model: ReturnRequest,
//         include: [Order, OrderItem],
//       },
//       transaction,
//     });

//     if (!refund) {
//       await transaction.rollback();
//       return res.status(404).json({ error: "Refund not found" });
//     }

//     // 2️⃣ Update product received and processed status
//     refund.productReceivedBySeller = true;
//     refund.status = "processed";
//     await refund.save({ transaction });

//     const { ReturnRequest: rr } = refund;

//     // 3️⃣ Delete order & order item safely (but not refund or return)
//     if (rr && rr.Order) {
//       await Order.destroy({
//         where: { id: rr.Order.id },
//         force: true, // permanent delete
//         transaction,
//       });
//     }

//     if (rr && rr.OrderItem) {
//       await OrderItem.destroy({
//         where: { id: rr.OrderItem.id },
//         force: true,
//         transaction,
//       });
//     }
//     await OrderItem.update(
//       { refunded: true },
//       { where: { id: rr.OrderItem.id }, transaction }
//     );

//     await transaction.commit();

//     return res.json({
//       message: "✅ Refund processed successfully and order removed.",
//       refund,
//     });

//   } catch (err) {
//     console.error("❌ Error processing refund:", err);
//     await transaction.rollback();
//     res.status(500).json({ error: "Server error while processing refund" });
//   }
// };

// const markRefundProcessed = async (req, res) => {
//   const transaction = await sequelize.transaction();

//   try {
//     const { refundId } = req.params;

//     // Fetch refund with its ReturnRequest, Order, and OrderItem
//     const refund = await Refund.findByPk(refundId, {
//       include: {
//         model: ReturnRequest,
//         include: [Order, OrderItem],
//       },
//       transaction,
//     });

//     if (!refund) {
//       await transaction.rollback();
//       return res.status(404).json({ error: "Refund not found" });
//     }

//     // Update product received and refund status
//     refund.productReceivedBySeller = true;
//     refund.status = "processed";
//     await refund.save({ transaction });

//     const { ReturnRequest: rr } = refund;

//     // ✅ Soft-delete / flag refunded instead of deleting
//     if (rr && rr.Order) {
//       await Order.update(
//         { refunded: true }, // add a 'refunded' BOOLEAN column to Order
//         { where: { id: rr.Order.id }, transaction }
//       );
//     }

//     if (rr && rr.OrderItem) {
//       await OrderItem.update(
//         { refunded: true }, // add a 'refunded' BOOLEAN column to OrderItem
//         { where: { id: rr.OrderItem.id }, transaction }
//       );
//     }

//     await transaction.commit();

//     return res.json({
//       message: "✅ Refund processed successfully and order marked as refunded.",
//       refund,
//     });
//   } catch (err) {
//     console.error("❌ Error processing refund:", err);
//     await transaction.rollback();
//     res.status(500).json({ error: "Server error while processing refund" });
//   }
// };

const markRefundProcessed = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { refundId } = req.params;

    // Fetch refund with its ReturnRequest, Order, and OrderItem
    const refund = await Refund.findByPk(refundId, {
      include: {
        model: ReturnRequest,
        include: [Order, OrderItem],
      },
      transaction,
    });

    if (!refund) {
      await transaction.rollback();
      return res.status(404).json({ error: "Refund not found" });
    }

    // Update product received and refund status
    refund.productReceivedBySeller = true;
    refund.status = "processed";
    await refund.save({ transaction });

    const { ReturnRequest: rr } = refund;

    if (rr && rr.OrderItem) {
      // 1️⃣ Nullify orderItemId in Reviews to avoid FK constraint error
      const Review = require("../models/Review"); // require here to avoid circular import
      await Review.update(
        { orderItemId: null },
        { where: { orderItemId: rr.OrderItem.id }, transaction }
      );

      // 2️⃣ Delete the OrderItem
      await OrderItem.destroy({
        where: { id: rr.OrderItem.id },
        force: true, // permanent delete
        transaction,
      });
    }

    if (rr && rr.Order) {
      // Delete the Order
      await Order.destroy({
        where: { id: rr.Order.id },
        force: true,
        transaction,
      });
    }

    await transaction.commit();

    return res.json({
      message: "✅ Refund processed successfully, order and order items deleted, reviews intact.",
      refund,
    });
  } catch (err) {
    console.error("❌ Error processing refund:", err);
    await transaction.rollback();
    res.status(500).json({ error: "Server error while processing refund" });
  }
};

module.exports = {
  handleCashfreeRefundWebhook,
  getAllRefunds,
  getRefundsByUser,
  markRefundProcessed
};