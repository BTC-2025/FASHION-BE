const { DataTypes } = require('sequelize');
const User = require('./User');
const { sequelize } = require('../config/database');

const SizeProfile = sequelize.define('SizeProfile', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },

  // Profile Details
  profileName: {
    type: DataTypes.STRING,
    allowNull: false, // e.g., "My Size", "Friend's Size"
  },
  gender: {
    type: DataTypes.ENUM('Male', 'Female', 'Other'),
    allowNull: true,
  },

  // Units: CM / IN / M
  sizeUnit: {
    type: DataTypes.ENUM('CM', 'IN', 'M'),
    defaultValue: 'CM',
    allowNull: false,
  },

  // 🧍 Upper Body Measurements
  chest: { type: DataTypes.FLOAT, allowNull: true },        // cm/in/m
  shoulder: { type: DataTypes.FLOAT, allowNull: true },     // cm/in/m
  armLength: { type: DataTypes.ENUM('Half sleeve', 'Full sleeve'), allowNull: true },
  armFit: { type: DataTypes.FLOAT, allowNull: true },      // Slim / Regular / Loose
  neck: { type: DataTypes.FLOAT, allowNull: true },         // cm/in/m
  height: { type: DataTypes.FLOAT, allowNull: true },       // cm/in/m

  // 👖 Lower Body Measurements
  waist: { type: DataTypes.FLOAT, allowNull: true },        // cm/in/m
  hips: { type: DataTypes.FLOAT, allowNull: true },         // cm/in/m
  inseam: { type: DataTypes.FLOAT, allowNull: true },       // cm/in/m
  thigh: { type: DataTypes.FLOAT, allowNull: true },        // cm/in/m
  rise: { type: DataTypes.FLOAT, allowNull: true },         // cm/in/m

  // 👟 Footwear
  shoeSize: { type: DataTypes.FLOAT, allowNull: true },
  shoeSizeUnit: {
    type: DataTypes.ENUM('UK', 'US', 'EU'),
    allowNull: true,
  },

}, {
  timestamps: true,
});

User.hasMany(SizeProfile, { foreignKey: 'userId', as: 'sizeProfiles' });
SizeProfile.belongsTo(User, { foreignKey: 'userId' });

module.exports = SizeProfile;