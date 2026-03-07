const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Station, Route, Schedule, Bus, Agency } = require('../models');
const { optionalAuth } = require('../middleware/auth');

router.get('/stations', async (req, res) => {
  try {
    const stations = await Station.findAll({
      where: { isActive: true },
      attributes: ['id', 'name', 'code', 'province', 'district', 'isHub'],
      order: [['name', 'ASC']]
    });
    res.json({ success: true, data: { stations } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch stations', error: error.message });
  }
});

router.get('/search', optionalAuth, async (req, res) => {
  try {
    const { departure, destination, date, page = 1, limit = 20 } = req.query;
    if (!departure || !destination || !date) {
      return res.status(400).json({ success: false, message: 'departure, destination, and date are required' });
    }

    const departureStation = await Station.findOne({
      where: { name: { [Op.iLike]: '%' + departure + '%' }, isActive: true }
    });

    if (!departureStation) {
      return res.status(404).json({ success: false, message: 'Departure station not found' });
    }

    const arrivalStation = await Station.findOne({
      where: { name: { [Op.iLike]: '%' + destination + '%' }, isActive: true }
    });

    if (!arrivalStation) {
      return res.status(404).json({ success: false, message: 'Destination station not found' });
    }

    const route = await Route.findOne({
      where: {
        departureStationId: departureStation.id,
        arrivalStationId: arrivalStation.id,
        isActive: true
      }
    });

    if (!route) {
      return res.status(404).json({ success: false, message: 'No route found between these stations' });
    }

    const schedules = await Schedule.findAll({
      where: {
        routeId: route.id,
        travelDate: date,
        status: { [Op.notIn]: ['cancelled', 'departed'] },
        availableSeats: { [Op.gt]: 0 }
      },
      include: [
        { model: Bus, attributes: ['id', 'registrationNumber', 'busType', 'capacity'] },
        { model: Agency, attributes: ['id', 'name', 'logo'] }
      ],
      order: [['departureTime', 'ASC']],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit)
    });

    const results = schedules.map(schedule => ({
      id: schedule.id,
      departureTime: schedule.departureTime,
      arrivalTime: schedule.arrivalTime,
      travelDate: schedule.travelDate,
      price: schedule.price,
      availableSeats: schedule.availableSeats,
      bus: schedule.Bus,
      agency: schedule.Agency
    }));

    res.json({ success: true, data: { schedules: results } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Search failed', error: error.message });
  }
});

router.get('/schedule/:id/seats', async (req, res) => {
  try {
    const schedule = await Schedule.findByPk(req.params.id, { include: [{ model: Bus }] });
    if (!schedule) return res.status(404).json({ success: false, message: 'Schedule not found' });

    const bookedSeats = await schedule.getBookings({
      where: { status: { [Op.notIn]: ['cancelled', 'failed'] } },
      attributes: ['seatNumber']
    });

    const bookedSeatNumbers = bookedSeats.map(b => b.seatNumber);
    const totalSeats = schedule.Bus.capacity;
    const seats = [];
    for (let i = 1; i <= totalSeats; i++) {
      seats.push({ number: i, available: !bookedSeatNumbers.includes(i), position: i % 2 === 1 ? 'window' : 'aisle' });
    }

    res.json({ success: true, data: { seats, availableCount: totalSeats - bookedSeatNumbers.length } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch seats', error: error.message });
  }
});

module.exports = router;
