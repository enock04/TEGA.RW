const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { User, Agency, Station, Route, Bus, Schedule, Booking, Ticket, Payment } = require('../models');
const { authenticate, authorize } = require('../middleware/auth');
const { validateStation, validateRoute, validateBus, validateSchedule } = require('../middleware/validate');

router.use(authenticate);
router.use(authorize(['admin']));

router.get('/dashboard', async (req, res) => {
  try {
    const totalBookings = await Booking.count();
    const totalRevenue = await Payment.sum('amount', { where: { status: 'completed' } });
    const totalUsers = await User.count({ where: { role: 'passenger' } });
    const totalAgencies = await Agency.count();
    const recentBookings = await Booking.findAll({ limit: 10, order: [['createdAt', 'DESC']], include: [User] });
    res.json({ success: true, data: { totalBookings, totalRevenue: totalRevenue || 0, totalUsers, totalAgencies, recentBookings } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard', error: error.message });
  }
});

router.get('/reports/bookings', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const where = {};
    if (startDate && endDate) {
      where.createdAt = { [Op.between]: [new Date(startDate), new Date(endDate)] };
    }
    const bookings = await Booking.findAll({ where, include: [User, Schedule], order: [['createdAt', 'DESC']] });
    res.json({ success: true, data: { bookings } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch bookings report', error: error.message });
  }
});

router.get('/reports/revenue', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const where = { status: 'completed' };
    if (startDate && endDate) {
      where.createdAt = { [Op.between]: [new Date(startDate), new Date(endDate)] };
    }
    const payments = await Payment.findAll({ where, include: [{ model: Booking, include: [Schedule] }] });
    const totalRevenue = payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
    const byPaymentMethod = payments.reduce((acc, p) => {
      acc[p.paymentMethod] = (acc[p.paymentMethod] || 0) + parseFloat(p.amount);
      return acc;
    }, {});
    res.json({ success: true, data: { totalRevenue, byPaymentMethod, payments } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch revenue report', error: error.message });
  }
});

router.post('/agencies', async (req, res) => {
  try {
    const { name, phone, email, address } = req.body;
    const agency = await Agency.create({ name, phone, email, address, status: 'active' });
    res.status(201).json({ success: true, message: 'Agency created', data: { agency } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create agency', error: error.message });
  }
});

router.get('/agencies', async (req, res) => {
  try {
    const agencies = await Agency.findAll({ order: [['createdAt', 'DESC']] });
    res.json({ success: true, data: { agencies } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch agencies', error: error.message });
  }
});

router.put('/agencies/:id', async (req, res) => {
  try {
    const agency = await Agency.findByPk(req.params.id);
    if (!agency) return res.status(404).json({ success: false, message: 'Agency not found' });
    await agency.update(req.body);
    res.json({ success: true, message: 'Agency updated', data: { agency } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update agency', error: error.message });
  }
});

router.delete('/agencies/:id', async (req, res) => {
  try {
    const agency = await Agency.findByPk(req.params.id);
    if (!agency) return res.status(404).json({ success: false, message: 'Agency not found' });
    await agency.destroy();
    res.json({ success: true, message: 'Agency deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete agency', error: error.message });
  }
});

router.post('/stations', validateStation, async (req, res) => {
  try {
    const { name, location, district, province } = req.body;
    const station = await Station.create({ name, location, district, province });
    res.status(201).json({ success: true, message: 'Station created', data: { station } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create station', error: error.message });
  }
});

router.get('/stations', async (req, res) => {
  try {
    const stations = await Station.findAll({ order: [['name', 'ASC']] });
    res.json({ success: true, data: { stations } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch stations', error: error.message });
  }
});

router.put('/stations/:id', validateStation, async (req, res) => {
  try {
    const station = await Station.findByPk(req.params.id);
    if (!station) return res.status(404).json({ success: false, message: 'Station not found' });
    await station.update(req.body);
    res.json({ success: true, message: 'Station updated', data: { station } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update station', error: error.message });
  }
});

router.delete('/stations/:id', async (req, res) => {
  try {
    const station = await Station.findByPk(req.params.id);
    if (!station) return res.status(404).json({ success: false, message: 'Station not found' });
    await station.destroy();
    res.json({ success: true, message: 'Station deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete station', error: error.message });
  }
});

router.post('/routes', validateRoute, async (req, res) => {
  try {
    const { name, originStationId, destinationStationId, distance, basePrice } = req.body;
    const route = await Route.create({ name, originStationId, destinationStationId, distance, basePrice });
    res.status(201).json({ success: true, message: 'Route created', data: { route } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create route', error: error.message });
  }
});

router.get('/routes', async (req, res) => {
  try {
    const routes = await Route.findAll({ include: [Station, Station], order: [['name', 'ASC']] });
    res.json({ success: true, data: { routes } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch routes', error: error.message });
  }
});

router.put('/routes/:id', validateRoute, async (req, res) => {
  try {
    const route = await Route.findByPk(req.params.id);
    if (!route) return res.status(404).json({ success: false, message: 'Route not found' });
    await route.update(req.body);
    res.json({ success: true, message: 'Route updated', data: { route } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update route', error: error.message });
  }
});

router.post('/buses', validateBus, async (req, res) => {
  try {
    const { plateNumber, model, capacity, agencyId, amenities } = req.body;
    const bus = await Bus.create({ plateNumber, model, capacity, agencyId, amenities, status: 'active' });
    res.status(201).json({ success: true, message: 'Bus created', data: { bus } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create bus', error: error.message });
  }
});

router.get('/buses', async (req, res) => {
  try {
    const { agencyId } = req.query;
    const where = agencyId ? { agencyId } : {};
    const buses = await Bus.findAll({ where, include: [Agency], order: [['createdAt', 'DESC']] });
    res.json({ success: true, data: { buses } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch buses', error: error.message });
  }
});

router.put('/buses/:id', validateBus, async (req, res) => {
  try {
    const bus = await Bus.findByPk(req.params.id);
    if (!bus) return res.status(404).json({ success: false, message: 'Bus not found' });
    await bus.update(req.body);
    res.json({ success: true, message: 'Bus updated', data: { bus } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update bus', error: error.message });
  }
});

router.post('/schedules', validateSchedule, async (req, res) => {
  try {
    const { routeId, busId, departureTime, arrivalTime, daysOfWeek, price, status } = req.body;
    const schedule = await Schedule.create({ routeId, busId, departureTime, arrivalTime, daysOfWeek, price, status: status || 'active' });
    res.status(201).json({ success: true, message: 'Schedule created', data: { schedule } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create schedule', error: error.message });
  }
});

router.get('/schedules', async (req, res) => {
  try {
    const { routeId, busId } = req.query;
    const where = {};
    if (routeId) where.routeId = routeId;
    if (busId) where.busId = busId;
    const schedules = await Schedule.findAll({ where, include: [Route, Bus], order: [['departureTime', 'ASC']] });
    res.json({ success: true, data: { schedules } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch schedules', error: error.message });
  }
});

router.put('/schedules/:id', validateSchedule, async (req, res) => {
  try {
    const schedule = await Schedule.findByPk(req.params.id);
    if (!schedule) return res.status(404).json({ success: false, message: 'Schedule not found' });
    await schedule.update(req.body);
    res.json({ success: true, message: 'Schedule updated', data: { schedule } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update schedule', error: error.message });
  }
});

router.get('/bookings', async (req, res) => {
  try {
    const { status, date } = req.query;
    const where = {};
    if (status) where.status = status;
    if (date) where.createdAt = { [Op.gte]: new Date(date) };
    const bookings = await Booking.findAll({ where, include: [User, Schedule], order: [['createdAt', 'DESC']] });
    res.json({ success: true, data: { bookings } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch bookings', error: error.message });
  }
});

router.get('/users', async (req, res) => {
  try {
    const { role } = req.query;
    const where = role ? { role } : {};
    const users = await User.findAll({ where, attributes: { exclude: ['password'] }, order: [['createdAt', 'DESC']] });
    res.json({ success: true, data: { users } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch users', error: error.message });
  }
});

module.exports = router;

