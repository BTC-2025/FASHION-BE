const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const ReturnRequest = require("./ReturnRequest");
const User = require("./User");

const Refund = sequelize.define(
  "Refund",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    returnRequestId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("initiated", "processed", "failed"),
      defaultValue: "initiated",
    },
    productReceivedBySeller: {
      type: DataTypes.BOOLEAN,
      defaultValue: false, // ✅ Mark true when seller confirms receipt
    },
    paymentResponse: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    timestamps: true,
  }
);

// ✅ Associations (non-destructive)
ReturnRequest.hasOne(Refund, {
  foreignKey: "returnRequestId",
  onDelete: "SET NULL", // prevent refund loss if ReturnRequest deleted
  onUpdate: "CASCADE",
});
Refund.belongsTo(ReturnRequest, {
  foreignKey: "returnRequestId",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});

User.hasMany(Refund, {
  foreignKey: "userId",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});
Refund.belongsTo(User, {
  foreignKey: "userId",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});

// ❌ Prevent Refund deletion too
Refund.beforeDestroy(() => {
  throw new Error("Refund records cannot be deleted.");
});

module.exports = Refund;