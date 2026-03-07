const { DataTypes } = require('sequelize');
const sequelize = require('../database/config');

const Booking = sequelize.define('Booking', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  bookingReference: {
    type: DataTypes.STRING(10),
    allowNull: false,
    unique: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  scheduleId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'schedules',
      key: 'id'
    }
  },
  passengerName: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  passengerPhone: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  passengerEmail: {
    type: DataTypes.STRING(255)
  },
  seatNumber: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  seatType: {
    type: DataTypes.ENUM('standard', 'premium', 'vip'),
    defaultValue: 'standard'
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'cancelled', 'completed', 'failed'),
    defaultValue: 'pending'
  },
  paymentStatus: {
    type: DataTypes.ENUM('pending', 'paid', 'failed', 'refunded'),
    defaultValue: 'pending'
  },
  paymentMethod: {
    type: DataTypes.ENUM('cash', 'momo_mtn', 'momo_airtel', 'bank_card', 'bank_transfer'),
    allowNull: true
  },
  paymentReference: {
    type: DataTypes.STRING(100)
  },
  bookingDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  travelDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  notes: {
    type: DataTypes.TEXT
  },
  isBoarded: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  boardedAt: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'bookings'
});

module.exports = Booking;

