const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false, // e.g., 'Shirts', 'Pants', 'Shoes'
  },
  imageUrl: {
    type: DataTypes.STRING,
    allowNull: true, // URL to product image
  },
  stock: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false,
  },
  tags: {  // For similar products (taglines as array)
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: [],
  },
  averageRating: {
  type: DataTypes.FLOAT,
  defaultValue: 0,
},
  // Size maintenance: availableSizes as JSON for product variants (e.g., { "S": { chest: 38, shoulder: 18 }, "M": { ... } })
  // Integrates with user sizes for fit recommendations later
  availableSizes: {
    type: DataTypes.JSON,
    defaultValue: {}, // e.g., { "S": { chest: 36, shoulder: 16, ... }, "M": { ... } }
  },
}, {
  timestamps: true,
});

module.exports = Product;