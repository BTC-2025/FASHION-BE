const { DataTypes } = require('sequelize');
const User = require('./User');
const Address = require('./Address');
const { sequelize } = require('../config/database');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  orderNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('cod-pending', 'paid', 'confirmed', 'shipped', 'delivered', 'cancelled','return-approved'),
    defaultValue: 'cod-pending',
  },
  paymentId: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  paymentStatus: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  paymentResponse: {  // Full Cashfree JSON
    type: DataTypes.JSON,
    allowNull: true,
  },
}, {
  timestamps: true,
});

User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'userId' });
Order.belongsTo(Address, { foreignKey: 'addressId', as: 'shippingAddress' });

module.exports = Order;