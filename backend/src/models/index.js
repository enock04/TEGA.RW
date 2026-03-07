const sequelize = require('../database/config');
const User = require('./User');
const Agency = require('./Agency');
const Station = require('./Station');
const Route = require('./Route');
const Bus = require('./Bus');
const Schedule = require('./Schedule');
const Booking = require('./Booking');
const Ticket = require('./Ticket');
const Payment = require('./Payment');

Agency.hasMany(User, { foreignKey: 'agencyId', as: 'users' });
User.belongsTo(Agency, { foreignKey: 'agencyId', as: 'agency' });

Station.hasMany(Route, { foreignKey: 'departureStationId', as: 'departureRoutes' });
Station.hasMany(Route, { foreignKey: 'arrivalStationId', as: 'arrivalRoutes' });
Route.belongsTo(Station, { foreignKey: 'departureStationId', as: 'departureStation' });
Route.belongsTo(Station, { foreignKey: 'arrivalStationId', as: 'arrivalStation' });
Route.belongsTo(Agency, { foreignKey: 'agencyId', as: 'agency' });
Agency.hasMany(Route, { foreignKey: 'agencyId', as: 'routes' });

Agency.hasMany(Bus, { foreignKey: 'agencyId', as: 'buses' });
Bus.belongsTo(Agency, { foreignKey: 'agencyId', as: 'agency' });

Route.hasMany(Schedule, { foreignKey: 'routeId', as: 'schedules' });
Schedule.belongsTo(Route, { foreignKey: 'routeId', as: 'route' });
Bus.hasMany(Schedule, { foreignKey: 'busId', as: 'schedules' });
Schedule.belongsTo(Bus, { foreignKey: 'busId', as: 'bus' });

User.hasMany(Booking, { foreignKey: 'userId', as: 'bookings' });
Booking.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Schedule.hasMany(Booking, { foreignKey: 'scheduleId', as: 'bookings' });
Booking.belongsTo(Schedule, { foreignKey: 'scheduleId', as: 'schedule' });

Booking.hasOne(Ticket, { foreignKey: 'bookingId', as: 'ticket' });
Ticket.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });

Booking.hasMany(Payment, { foreignKey: 'bookingId', as: 'payments' });
Payment.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });

module.exports = {
  sequelize,
  User,
  Agency,
  Station,
  Route,
  Bus,
  Schedule,
  Booking,
  Ticket,
  Payment
};

