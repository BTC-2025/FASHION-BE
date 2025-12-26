const Complaint = require("../models/Complaint");
const ReturnRequest = require("../models/ReturnRequest");
const Refund = require("../models/Refund");
const OrderItem = require("../models/OrderItem");
const Order = require("../models/Order");
const User = require("../models/User");
const sendMail = require("../utils/mailer");

const processComplaint = async (req, res) => {
  try {
    const { complaintId } = req.params;
    const { type } = req.body; // "reject", "return", "replacement"

    if (!["reject", "return", "replacement"].includes(type))
      return res.status(400).json({ error: "Invalid type" });

    const complaint = await Complaint.findByPk(complaintId, { include: [User] });
    if (!complaint) return res.status(404).json({ error: "Complaint not found" });

    complaint.type = type;
    complaint.status = "processed";
    await complaint.save();

    let returnRequest = null;
    let refund = null;

    // 1️⃣ Handle return automatically
    if (type === "return") {
      returnRequest = await ReturnRequest.create({
        orderId: complaint.orderId,
        orderItemId: complaint.orderItemId,
        userId: complaint.userId,
        reason: complaint.reason,
        status: "approved",
      });

      await OrderItem.update({ returnStatus: "approved" }, { where: { id: complaint.orderItemId } });
      await Order.update({ status: "return-approved" }, { where: { id: complaint.orderId } });

      const orderItem = await OrderItem.findByPk(complaint.orderItemId);
      const order = await Order.findByPk(complaint.orderId);
      const refundAmount = parseFloat(orderItem.priceAtPurchase) * orderItem.quantity;

      refund = await Refund.create({
        returnRequestId: returnRequest.id,
        userId: complaint.userId,
        amount: refundAmount,
        status: "initiated",
        productReceivedBySeller: false,
        paymentResponse: order.paymentResponse,
      });
    }

    // 2️⃣ Compose email content based on type
    let subject = "";
    let text = "";

    switch (type) {
      case "reject":
        subject = "Your Complaint Has Been Rejected";
        text = `Hello ${complaint.User.name},\n\nYour complaint for order ${complaint.orderId} has been rejected.\n\nReason: ${complaint.reason}\n\nThank you.`;
        break;

      case "return":
        subject = "Return Request Approved";
        text = `Hello ${complaint.User.name},\n\nYour complaint for order ${complaint.orderId} has been approved for return.\n\nReturn Request ID: ${returnRequest.id}\nRefund Amount: ${refund.amount}\n\nThank you.`;
        break;

      case "replacement":
        subject = "Replacement Request Approved";
        text = `Hello ${complaint.User.name},\n\nYour complaint for order ${complaint.orderId} has been approved for replacement.\n\nWe will dispatch the replacement shortly.\n\nThank you.`;
        break;
    }

    // 3️⃣ Send email
    await sendMail(complaint.User.email, subject, text);

    res.status(200).json({ message: "Complaint processed & email sent", complaint, returnRequest, refund });
  } catch (err) {
    console.error("❌ Error processing complaint:", err);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = { processComplaint };