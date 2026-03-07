const { DataTypes } = require('sequelize');
const sequelize = require('../database/config');

const Station = sequelize.define('Station', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  code: {
    type: DataTypes.STRING(10),
    allowNull: false,
    unique: true
  },
  province: {
    type: DataTypes.ENUM(
      'Kigali', 'Northern', 'Southern', 'Eastern', 'Western', 'Northern'
    ),
    allowNull: false
  },
  district: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  sector: {
    type: DataTypes.STRING(100)
  },
  address: {
    type: DataTypes.STRING(500)
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 8)
  },
  longitude: {
    type: DataTypes.DECIMAL(11, 8)
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  isHub: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'stations'
});

module.exports = Station;

