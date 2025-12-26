const { DataTypes } = require('sequelize');
const User = require('./User');
const { sequelize } = require('../config/database');

const PendingOrder = sequelize.define('PendingOrder', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  sessionId: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  itemsData: {
    type: DataTypes.JSON,  // Array: [{productId, quantity, selectedSize, priceAtPurchase}]
    allowNull: false,
  },
  addressId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  paymentId: {  // Cashfree order_id
    type: DataTypes.STRING,
    allowNull: true,
  },
  type: {
    type: DataTypes.ENUM('cart', 'buy_now'),
    allowNull: false,
  },
  status: {  // pending, failed
    type: DataTypes.ENUM('pending', 'failed'),
    defaultValue: 'pending',
  },
}, {
  timestamps: true,
});

User.hasMany(PendingOrder, { foreignKey: 'userId', as: 'pendingOrders' });
PendingOrder.belongsTo(User, { foreignKey: 'userId' });

module.exports = PendingOrder;