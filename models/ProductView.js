const { DataTypes } = require('sequelize');
const User = require('./User');
const Product = require('./Product');
const { sequelize } = require('../config/database');

const ProductView = sequelize.define('ProductView', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  viewedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  timestamps: false,
});

User.hasMany(ProductView, { foreignKey: 'userId' });
Product.hasMany(ProductView, { foreignKey: 'productId' });
ProductView.belongsTo(User, { foreignKey: 'userId' });
ProductView.belongsTo(Product, { foreignKey: 'productId' });

module.exports = ProductView;