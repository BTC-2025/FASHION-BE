// models/Review.js
const { DataTypes } = require("sequelize");
const { sequelize }= require("../config/database")
const User = require("./User");
const Product = require("./Product");
const OrderItem = require("./OrderItem");

const Review = sequelize.define("Review", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  rating: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: { min: 1, max: 5 },
  },
  comment: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  orderItemId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  indexes: [
    {
      unique: true,
      fields: ["productId", "userId"], // one review per user per product
    },
  ],
});

Review.belongsTo(User, { foreignKey: "userId" });
Review.belongsTo(Product, { foreignKey: "productId" });
Review.belongsTo(OrderItem, { foreignKey: "orderItemId" });

module.exports = Review;