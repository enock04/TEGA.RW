const { DataTypes } = require('sequelize');
const sequelize = require('../database/config');

const Bus = sequelize.define('Bus', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  agencyId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'agencies',
      key: 'id'
    }
  },
  registrationNumber: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  plateNumber: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  model: {
    type: DataTypes.STRING(100)
  },
  brand: {
    type: DataTypes.STRING(100)
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 45
  },
  busType: {
    type: DataTypes.ENUM('standard', 'luxury', 'vip', 'sleeper'),
    defaultValue: 'standard'
  },
  amenities: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  hasWiFi: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  hasAirConditioning: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  hasPowerOutlets: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  hasToilet: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  lastMaintenanceDate: {
    type: DataTypes.DATE
  },
  nextMaintenanceDate: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'buses'
});

module.exports = Bus;

