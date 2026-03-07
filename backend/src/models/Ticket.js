const { DataTypes } = require('sequelize');
const sequelize = require('../database/config');

const Ticket = sequelize.define('Ticket', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  bookingId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'bookings',
      key: 'id'
    }
  },
  ticketNumber: {
    type: DataTypes.STRING(15),
    allowNull: false,
    unique: true
  },
  qrCode: {
    type: DataTypes.TEXT
  },
  qrCodeData: {
    type: DataTypes.TEXT
  },
  status: {
    type: DataTypes.ENUM('valid', 'used', 'cancelled', 'expired'),
    defaultValue: 'valid'
  },
  issuedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  usedAt: {
    type: DataTypes.DATE
  },
  barcode: {
    type: DataTypes.STRING(50)
  }
}, {
  tableName: 'tickets'
});

module.exports = Ticket;

