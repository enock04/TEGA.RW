const { DataTypes } = require('sequelize');
const sequelize = require('../database/config');

const Payment = sequelize.define('Payment', {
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
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  currency: {
    type: DataTypes.STRING(3),
    defaultValue: 'RWF'
  },
  paymentMethod: {
    type: DataTypes.ENUM('momo_mtn', 'momo_airtel', 'bank_card', 'bank_transfer', 'cash'),
    allowNull: false
  },
  paymentStatus: {
    type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled'),
    defaultValue: 'pending'
  },
  transactionId: {
    type: DataTypes.STRING(100),
    unique: true
  },
  providerReference: {
    type: DataTypes.STRING(100)
  },
  provider: {
    type: DataTypes.STRING(50)
  },
  customerPhone: {
    type: DataTypes.STRING(20)
  },
  customerEmail: {
    type: DataTypes.STRING(255)
  },
  description: {
    type: DataTypes.STRING(500)
  },
  metadata: {
    type: DataTypes.JSONB,
    defaultValue: {}
  },
  callbackUrl: {
    type: DataTypes.STRING(500)
  },
  processedAt: {
    type: DataTypes.DATE
  },
  failureReason: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'payments'
});

module.exports = Payment;

