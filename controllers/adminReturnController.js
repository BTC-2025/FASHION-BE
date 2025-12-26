require('dotenv').config();
const { v4: uuidv4 } = require('uuid');
const ReturnRequest = require('../models/ReturnRequest');
const OrderItem = require('../models/OrderItem');
const Order = require('../models/Order');
const Refund = require('../models/Refund');
const Product = require('../models/Product');

// ---------------------
// Approve / Reject Return Request
// ---------------------
// const approveReturnRequest = async (req, res) => {
//   try {
//     const { requestId } = req.params;
//     const { status } = req.body;

//     if (!["approved", "rejected"].includes(status))
//       return res.status(400).json({ error: "Invalid status" });

//     // Fetch the return request with related Order & OrderItem
//     const request = await ReturnRequest.findByPk(requestId, {
//       include: [OrderItem, Order],
//     });

//     if (!request) return res.status(404).json({ error: "Return request not found" });
//     if (request.status !== "pending") return res.status(400).json({ error: "Request already processed" });

//     if (status === "approved") {
//       // 1️⃣ Update OrderItem & Order statuses
//       await OrderItem.update(
//         { returnStatus: "approved" },
//         { where: { id: request.orderItemId } }
//       );
//       await Order.update(
//         { status: "return-approved" },
//         { where: { id: request.orderId } }
//       );

//       // 2️⃣ Calculate refund amount
//       const orderItem = await OrderItem.findByPk(request.orderItemId);
//       const refundAmount = parseFloat(orderItem.priceAtPurchase) * orderItem.quantity;
//       const referenceId = `REF-${uuidv4().slice(0, 8).toUpperCase()}`;

//       // 3️⃣ Create Refund record
//       const refund = await Refund.create({
//         returnRequestId: request.id,
//         userId: request.userId,
//         orderId: request.orderId,
//         orderItemId: request.orderItemId,
//         amount: refundAmount,
//         status: "initiated",
//         paymentResponse: null, // No payment integration for now
//       });

//       // 4️⃣ Update return request status
//       request.status = "approved";
//       await request.save();

//       return res.status(200).json({
//         message: "Return approved & refund created",
//         request,
//         refund
//       });
//     }

//     // ❌ If rejected
//     if (status === "rejected") {
//       await OrderItem.update(
//         { returnStatus: "rejected" },
//         { where: { id: request.orderItemId } }
//       );

//       request.status = "rejected";
//       await request.save();

//       return res.status(200).json({
//         message: "Return request rejected",
//         request
//       });
//     }

//   } catch (err) {
//     console.error("❌ Error in approveReturnRequest:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// };

const approveReturnRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status } = req.body;

    if (!["approved", "rejected"].includes(status))
      return res.status(400).json({ error: "Invalid status" });

    // Fetch the return request with related Order & OrderItem
    const request = await ReturnRequest.findByPk(requestId, {
      include: [OrderItem, Order],
    });

    if (!request)
      return res.status(404).json({ error: "Return request not found" });

    if (request.status !== "pending")
      return res.status(400).json({ error: "Request already processed" });

    if (status === "approved") {
      // 1️⃣ Update OrderItem & Order statuses
      await OrderItem.update(
        { returnStatus: "approved" },
        { where: { id: request.orderItemId } }
      );
      await Order.update(
        { status: "return-approved" },
        { where: { id: request.orderId } }
      );

      // 2️⃣ Calculate refund amount
      const orderItem = await OrderItem.findByPk(request.orderItemId);
      const order = await Order.findByPk(request.orderId); // Get the order details
      const refundAmount = parseFloat(orderItem.priceAtPurchase) * orderItem.quantity;

      // 3️⃣ Create Refund record with paymentResponse from the order
      const refund = await Refund.create({
        returnRequestId: request.id,
        userId: request.userId,
        orderId: request.orderId,
        orderItemId: request.orderItemId,
        amount: refundAmount,
        status: "initiated",
        paymentResponse: order.paymentResponse, // copy payment info here
      });


      // 4️⃣ Update return request status
      request.status = "approved";
      await request.save();

      return res.status(200).json({
        message: "Return approved & refund created",
        request,
        refund,
      });
    }

    // ❌ If rejected
    if (status === "rejected") {
      await OrderItem.update(
        { returnStatus: "rejected" },
        { where: { id: request.orderItemId } }
      );

      request.status = "rejected";
      await request.save();

      return res.status(200).json({
        message: "Return request rejected",
        request,
      });
    }
  } catch (err) {
    console.error("❌ Error in approveReturnRequest:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// ---------------------
// Get all return requests
// ---------------------
const getAllReturnRequests = async (req, res) => {
  try {
    const returns = await ReturnRequest.findAll({
      include: [OrderItem, Order],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json(returns);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// ---------------------
// Get return request by ID
// ---------------------
const getReturnById = async (req, res) => {
  try {
    const { requestId } = req.params;
    const returnReq = await ReturnRequest.findByPk(requestId, {
      include: [OrderItem, Order]
    });
    if (!returnReq) return res.status(404).json({ error: "Return not found" });
    res.status(200).json(returnReq);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = { approveReturnRequest, getAllReturnRequests, getReturnById };