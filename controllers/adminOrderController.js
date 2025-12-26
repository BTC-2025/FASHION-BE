const Order = require("../models/Order");
const OrderItem = require("../models/OrderItem");
const Product = require("../models/Product");
const User = require("../models/User");
const Address = require("../models/Address");

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [
        {
          model: User,
          attributes: ["id", "name", "email"],
        },
        {
          model: Address,
          as: "shippingAddress",
          attributes: ["id", "name", "street", "city", "state", "pincode", "mobile"],
        },
        {
          model: OrderItem,
          as: "items",
          include: [
            {
              model: Product,
              attributes: ["id", "name", "price", "imageUrl", "category"],
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    if (!orders || orders.length === 0)
      return res.status(404).json({ error: "No orders found" });

    // 🧮 Format each order (with totals + readable payment info)
    const formattedOrders = orders.map(order => {
      let recalculatedTotal = 0;

      const items = order.items.map(item => {
        const itemTotal =
          parseFloat(item.priceAtPurchase) * parseInt(item.quantity);
        recalculatedTotal += itemTotal;

        return {
          id: item.id,
          quantity: item.quantity,
          selectedSize: item.selectedSize,
          priceAtPurchase: item.priceAtPurchase,
          itemTotal: itemTotal.toFixed(2),
          product: item.product,
        };
      });

      // Safely parse paymentResponse JSON
      let paymentInfo = null;
      try {
        if (typeof order.paymentResponse === "string") {
          paymentInfo = JSON.parse(order.paymentResponse);
        } else {
          paymentInfo = order.paymentResponse;
        }
      } catch (err) {
        paymentInfo = { error: "Invalid JSON format in paymentResponse" };
      }

      return {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalAmount: recalculatedTotal.toFixed(2),
        paymentId: order.paymentId,
        paymentStatus: order.paymentStatus,
        paymentDetails: paymentInfo,
        user: order.user,
        shippingAddress: order.shippingAddress,
        items,
        createdAt: order.createdAt,
      };
    });

    res.status(200).json(formattedOrders);
  } catch (err) {
    console.error("❌ Error fetching all orders:", err);
    res.status(500).json({ error: "Server error" });
  }
};



const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    console.log(orderId)

    // ✅ Validate status
    const validStatuses = ['cod-pending', 'paid', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    // ✅ Find the order
    const order = await Order.findByPk(orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // ✅ Update status
    order.status = status;
    await order.save();

    res.status(200).json({ message: "Order status updated successfully", order });
  } catch (err) {
    console.error("❌ Error updating order status:", err);
    res.status(500).json({ error: "Server error" });
  }
};


module.exports = { getAllOrders, updateOrderStatus };