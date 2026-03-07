const { DataTypes } = require('sequelize');
const sequelize = require('../database/config');

const Schedule = sequelize.define('Schedule', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  routeId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'routes',
      key: 'id'
    }
  },
  busId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'buses',
      key: 'id'
    }
  },
  departureTime: {
    type: DataTypes.TIME,
    allowNull: false
  },
  arrivalTime: {
    type: DataTypes.TIME,
    allowNull: false
  },
  travelDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  availableSeats: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 45
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('scheduled', 'boarding', 'departed', 'arrived', 'cancelled'),
    defaultValue: 'scheduled'
  },
  boardingGate: {
    type: DataTypes.STRING(10)
  },
  platform: {
    type: DataTypes.STRING(10)
  },
  notes: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'schedules'
});

module.exports = Schedule;

