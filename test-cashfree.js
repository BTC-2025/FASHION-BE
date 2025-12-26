// test-cashfree-sandbox.js
const { Cashfree } = require('cashfree-pg');
require('dotenv').config();
console.log("ENV DEBUG:", process.env.X_CLIENT_ID, process.env.X_CLIENT_SECRET);

// === 1. Initialize Cashfree with Sandbox keys ===
const cashfree = new Cashfree({
  clientId: process.env.X_CLIENT_ID,       // Replace with your sandbox App ID
  clientSecret:process.env.X_CLIENT_SECRET, // Replace with your sandbox Secret Key
  environment: "SANDBOX",                // Must be SANDBOX for testing
});

// === 2. Prepare a test order ===
const testOrder = {
  order_amount: 1.00,                     // Test amount
  order_currency: "INR",
  order_id: `TEST-${Date.now()}`,         // Unique order ID
  customer_details: {
    customer_id: `CUST-${Date.now()}`,
    customer_email: "test@example.com",
    customer_phone: "9999999999",
    customer_name: "Test User",
  },
  order_meta: {
    return_url: "https://yourdomain.com/return",  // Redirect after payment
    notify_url: "https://yourdomain.com/webhook", // Webhook endpoint
  },
};

// === 3. Create the order ===
cashfree.PGCreateOrder(testOrder)
  .then((response) => {
    console.log("✅ Success! Payment Link:", response.data.payment_link);
    console.log("Order ID:", response.data.order_id);
  })
  .catch((err) => {
    console.error("❌ Error Details:", err.response?.data || err.message);
    // console.log(cashfree.clientId, cashfree.clientSecret);
  });