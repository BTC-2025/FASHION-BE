// utils/mailer.js
const nodemailer = require("nodemailer");

// Example: Using Gmail SMTP (you can use SendGrid or any provider)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER, // your email
    pass: process.env.EMAIL_PASS, // app password or SMTP password
  },
});

const sendMail = async (to, subject, text) => {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject,
      text,
    });
  } catch (err) {
    console.error("❌ Error sending email:", err);
  }
};

module.exports = sendMail;