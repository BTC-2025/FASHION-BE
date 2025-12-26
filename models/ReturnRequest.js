const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const User = require("./User");
const Order = require("./Order");
const OrderItem = require("./OrderItem");

const ReturnRequest = sequelize.define(
  "ReturnRequest",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    orderId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    orderItemId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    reason: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("pending", "approved", "rejected"),
      defaultValue: "pending",
    },
  },
  {
    timestamps: true,
    paranoid: true, // ✅ optional: keeps a deletedAt column, for soft delete tracking
  }
);

// ✅ Associations (safe)
User.hasMany(ReturnRequest, {
  foreignKey: "userId",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});
ReturnRequest.belongsTo(User, {
  foreignKey: "userId",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});

Order.hasMany(ReturnRequest, {
  foreignKey: "orderId",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});
ReturnRequest.belongsTo(Order, {
  foreignKey: "orderId",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});

OrderItem.hasOne(ReturnRequest, {
  foreignKey: "orderItemId",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});
ReturnRequest.belongsTo(OrderItem, {
  foreignKey: "orderItemId",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});

// ❌ Prevent any deletion — hard or soft
ReturnRequest.beforeDestroy(() => {
  throw new Error("ReturnRequest records cannot be deleted.");
});

module.exports = ReturnRequest;