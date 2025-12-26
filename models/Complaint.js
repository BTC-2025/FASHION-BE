// models/Complaint.js
const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const User = require("./User");
const Order = require("./Order");
const OrderItem = require("./OrderItem");

const Complaint = sequelize.define(
  "Complaint",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    orderId: { type: DataTypes.INTEGER, allowNull: false },
    orderItemId: { type: DataTypes.INTEGER, allowNull: false },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    reason: { type: DataTypes.STRING, allowNull: false },
    type: { type: DataTypes.ENUM("reject", "return", "replacement"), allowNull: true }, // assigned by admin
    status: { type: DataTypes.ENUM("pending", "processed"), defaultValue: "pending" },
  },
  { timestamps: true }
);

// Associations
User.hasMany(Complaint, { foreignKey: "userId" });
Complaint.belongsTo(User, { foreignKey: "userId" });

Order.hasMany(Complaint, { foreignKey: "orderId" });
Complaint.belongsTo(Order, { foreignKey: "orderId" });

OrderItem.hasMany(Complaint, { foreignKey: "orderItemId" });
Complaint.belongsTo(OrderItem, { foreignKey: "orderItemId" });

module.exports = Complaint;