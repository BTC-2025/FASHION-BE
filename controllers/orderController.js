require("dotenv").config();
const { v4: uuidv4 } = require("uuid");
const crypto = require("crypto");
const PendingOrder = require("../models/PendingOrder");
const Order = require("../models/Order");
const OrderItem = require("../models/OrderItem");
const Cart = require("../models/Cart");
const CartItem = require("../models/CartItem");
const Product = require("../models/Product");
const Address = require("../models/Address");
const User = require("../models/User");
const { Cashfree, CFEnvironment } = require("cashfree-pg");

const CLIENT_ID = process.env.X_CLIENT_ID;
const CLIENT_SECRET = process.env.X_CLIENT_SECRET;

const cashfree = new Cashfree(CFEnvironment.SANDBOX, CLIENT_ID, CLIENT_SECRET);

// ---------------------
// Helper functions
// ---------------------

const clearCart = async (userId) => {
  const cart = await Cart.findOne({ where: { userId } });
  if (cart) await CartItem.destroy({ where: { cartId: cart.id } });
};

const createOrderFromPending = async (pendingId, status, paymentResponse) => {
  console.log("Creating order from pending:", pendingId, status);
  const pending = await PendingOrder.findByPk(pendingId);
  if (!pending || pending.status !== "pending") {
    console.warn("Pending order invalid or already processed");
    return null; // idempotent: ignore
  }

  const orderNumber = `ORD-${new Date().getFullYear()}-${uuidv4().slice(0, 6).toUpperCase()}`;
  const order = await Order.create({
    orderNumber,
    totalAmount: pending.totalAmount,
    userId: pending.userId,
    addressId: pending.addressId,
    status,
    paymentId: pending.paymentId,
    paymentResponse,
  });

  console.log(order)

  for (const itemData of pending.itemsData) {
    await OrderItem.create({
      orderId: order.id,
      productId: itemData.productId,
      quantity: itemData.quantity,
      selectedSize: itemData.selectedSize,
      priceAtPurchase: itemData.priceAtPurchase,
    });
  }

  await pending.destroy();
  if (pending.type === "cart") await clearCart(pending.userId);

  return order;
};

// ---------------------
// Cart Checkout
// ---------------------

const createOrderFromCart = async (req, res) => {
  try {
    const { addressId, paymentMethod = "card" } = req.body;
    const userId = req.user.id;

    const address = await Address.findOne({ where: { id: addressId, userId } });
    if (!address) return res.status(404).json({ error: "Address not found" });

    const cart = await Cart.findOne({
      where: { userId },
      include: [{ model: CartItem, as: "items", include: [{ model: Product }] }],
    });
    if (!cart || !cart.items.length) return res.status(400).json({ error: "Cart is empty" });

    const totalAmount = cart.items.reduce(
      (sum, item) => sum + parseFloat(item.Product.price) * item.quantity,
      0
    );

    const sessionId = uuidv4().slice(0, 8);
    const itemsData = cart.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      selectedSize: item.selectedSize,
      priceAtPurchase: item.Product.price,
    }));

    if (paymentMethod === "cod") {
      const orderNumber = `ORD-${new Date().getFullYear()}-${uuidv4().slice(0, 6).toUpperCase()}`;
      const order = await Order.create({
        orderNumber,
        totalAmount,
        userId,
        addressId,
        status: "cod-pending",
      });

      for (const itemData of itemsData) {
        await OrderItem.create({
          orderId: order.id,
          productId: itemData.productId,
          quantity: itemData.quantity,
          selectedSize: itemData.selectedSize,
          priceAtPurchase: itemData.priceAtPurchase,
        });
      }

      await clearCart(userId);
      return res.status(201).json({ order, message: "COD order placed successfully" });
    }

    // Online payment
    const pending = await PendingOrder.create({
      sessionId,
      totalAmount,
      itemsData,
      addressId,
      userId,
      type: "cart",
      status: "pending",
    });

    const orderNumber = `ORD-${new Date().getFullYear()}-${uuidv4().slice(0, 6).toUpperCase()}`;
    const paymentRequest = {
      order_amount: totalAmount,
      order_currency: "INR",
      order_id: orderNumber,
      customer_details: {
        customer_id: `CUST-${userId}`,
        customer_phone: String(address.mobile).trim(),
        customer_email: req.user.email || "customer@example.com",
        customer_name: req.user.name || "Customer",
      },
      order_meta: {
        return_url: `${process.env.BASE_URL}/api/orders/return?sessionId=${sessionId}`,
        notify_url: `${process.env.BASE_URL}/api/orders/webhook`,
      },
    };

    const paymentResponse = await cashfree.PGCreateOrder(paymentRequest);
    if (!paymentResponse?.data?.payment_session_id) {
      await pending.destroy();
      return res.status(400).json({ error: "Payment initiation failed" });
    }

    pending.paymentId = paymentResponse.data.order_id;
    await pending.save();

    return res.status(201).json({
      sessionId,
      totalAmount,
      paymentSessionId: paymentResponse.data.payment_session_id,
      message: "Use this session ID to render payment page via Cashfree SDK",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ---------------------
// Buy Now Checkout
// ---------------------

const createOrderBuyNow = async (req, res) => {
  try {
    const { productId, quantity = 1, selectedSize, addressId, paymentMethod = "card" } = req.body;
    const userId = req.user.id;

    const address = await Address.findOne({ where: { id: addressId, userId } });
    if (!address) return res.status(404).json({ error: "Address not found" });

    const product = await Product.findByPk(productId);
    if (!product || product.stock < quantity) return res.status(400).json({ error: "Invalid product or insufficient stock" });

    const totalAmount = parseFloat(product.price) * quantity;
    const sessionId = uuidv4().slice(0, 8);
    const itemsData = [{ productId, quantity, selectedSize, priceAtPurchase: product.price }];

    if (paymentMethod === "cod") {
      const orderNumber = `ORD-${new Date().getFullYear()}-${uuidv4().slice(0, 6).toUpperCase()}`;
      const order = await Order.create({
        orderNumber,
        totalAmount,
        userId,
        addressId,
        status: "cod-pending",
      });
      await OrderItem.create({
        orderId: order.id,
        productId,
        quantity,
        selectedSize,
        priceAtPurchase: product.price,
      });
      return res.status(201).json({ order, message: "COD order placed" });
    }

    const pending = await PendingOrder.create({
      sessionId,
      totalAmount,
      itemsData,
      addressId,
      userId,
      type: "buy_now",
      status: "pending",
    });

    const orderNumber = `ORD-${new Date().getFullYear()}-${uuidv4().slice(0, 6).toUpperCase()}`;
    const paymentRequest = {
      order_amount: totalAmount,
      order_currency: "INR",
      order_id: orderNumber,
      customer_details: {
        customer_id: `CUST-${userId}`,
        customer_phone: String(address.mobile).trim(),
        customer_email: req.user.email || "customer@example.com",
        customer_name: req.user.name || "Customer",
      },
      order_meta: {
        return_url: `${process.env.NOTIFY_URL}/api/orders/return?sessionId=${sessionId}`,
        // return_url:"www.burjtechconsultancy.com",
        notify_url: `${process.env.NOTIFY_URL}/api/orders/webhook`,
      },
    };
    console.log(paymentRequest)

    const paymentResponse = await cashfree.PGCreateOrder(paymentRequest);
    if (!paymentResponse?.data?.payment_session_id) {
      await pending.destroy();
      return res.status(400).json({ error: "Payment initiation failed" });
    }

    pending.paymentId = paymentResponse.data.order_id;
    await pending.save();

    return res.status(201).json({
      sessionId,
      totalAmount,
      paymentSessionId: paymentResponse.data.payment_session_id,
      message: "Use this session ID to render payment page via Cashfree SDK",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ---------------------
// Webhook Handler
// ---------------------



//previously good working code 
const handleCashfreeWebhook = async (req, res) => {
  try {
    // 1️⃣ Respond immediately to stop retries
    if (!res.headersSent) res.status(200).send("OK");

    // 2️⃣ Extract actual event and order ID
    const eventType = req.body.type;
    const orderId = req.body.data?.order?.order_id;
    const paymentResponse = req.body.data?.payment;

    // 3️⃣ Logging
    console.log("[WEBHOOK] Event type:", eventType);
    console.log("[WEBHOOK] Order ID:", orderId);

    // 4️⃣ Process only if order exists
    if (eventType === "PAYMENT_SUCCESS_WEBHOOK" && orderId) {
      const pending = await PendingOrder.findOne({ where: { paymentId: orderId } });
      if (pending) await createOrderFromPending(pending.id, "paid", paymentResponse);
    } else if (eventType === "PAYMENT_FAILED_WEBHOOK" && orderId) {
      const pending = await PendingOrder.findOne({ where: { paymentId: orderId } });
      if (pending) {
        pending.status = "failed";
        await pending.save();
      }
    }
  } catch (err) {
    console.error("[WEBHOOK ERROR]", err.message);
  }
};


//get orders by userId
const getOrderByuserId = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch orders with related tables
    const orders = await Order.findAll({
      where: { userId },
      include: [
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
        {
          model: Address,
          as: "shippingAddress",
          attributes: ["id", "name", "street", "city", "state", "pincode","mobile"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    if (!orders || orders.length === 0)
      return res.status(404).json({ error: "No orders found" });

    // 🧮 Add computed totals (per item + per order)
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
          itemTotal: itemTotal.toFixed(2), // 👈 added field
          product: item.product,
          productId:item.productId,
          
        };
      });

      return {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        paymentStatus: order.paymentStatus,
        totalAmount: recalculatedTotal.toFixed(2), // 👈 updated total
        createdAt: order.createdAt,
        shippingAddress: order.shippingAddress,
        items,
      };
    });

    res.status(200).json(formattedOrders);
  } catch (err) {
    console.error("❌ Error fetching user orders:", err);
    res.status(500).json({ error: "Server error" });
  }
};



// ---------------------
// Export
// ---------------------
module.exports = {
  createOrderFromCart,
  createOrderBuyNow,
  handleCashfreeWebhook,
  getOrderByuserId
};