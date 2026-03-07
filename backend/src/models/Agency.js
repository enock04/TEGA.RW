const { DataTypes } = require('sequelize');
const sequelize = require('../database/config');

const Agency = sequelize.define('Agency', {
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
  description: {
    type: DataTypes.TEXT
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(255),
    validate: {
      isEmail: true
    }
  },
  address: {
    type: DataTypes.STRING(500)
  },
  logo: {
    type: DataTypes.STRING(500)
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  bankAccountNumber: {
    type: DataTypes.STRING(50)
  },
  bankName: {
    type: DataTypes.STRING(100)
  },
  momoProvider: {
    type: DataTypes.ENUM('mtn', 'airtel', 'both'),
    defaultValue: 'both'
  },
  momoAccountNumber: {
    type: DataTypes.STRING(20)
  }
}, {
  tableName: 'agencies'
});

module.exports = Agency;

