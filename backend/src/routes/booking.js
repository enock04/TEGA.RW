const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Booking, Schedule, Ticket, User, Bus } = require('../models');
const { authenticate } = require('../middleware/auth');
const { generateBookingReference } = require('../utils/helpers');

router.post('/', authenticate, async (req, res) => {
  try {
    const { scheduleId, passengers, seatNumbers } = req.body;
    const userId = req.user.id;

    if (!scheduleId || !passengers || !seatNumbers || passengers.length === 0) {
      return res.status(400).json({ success: false, message: 'scheduleId, passengers, and seatNumbers are required' });
    }

    if (passengers.length !== seatNumbers.length) {
      return res.status(400).json({ success: false, message: 'Number of passengers must match number of seats' });
    }

    const schedule = await Schedule.findByPk(scheduleId, { include: [{ model: Bus }] });

    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }

    if (schedule.availableSeats < passengers.length) {
      return res.status(400).json({ success: false, message: 'Not enough available seats' });
    }

    const existingBookings = await Booking.findAll({
      where: { scheduleId, seatNumber: { [Op.in]: seatNumbers }, status: { [Op.notIn]: ['cancelled', 'failed'] } }
    });

    if (existingBookings.length > 0) {
      const bookedSeats = existingBookings.map(b => b.seatNumber).join(', ');
      return res.status(400).json({ success: false, message: 'Seats already booked: ' + bookedSeats });
    }

    const bookingReference = generateBookingReference();
    const totalAmount = schedule.price * passengers.length;

    const booking = await Booking.create({
      bookingReference,
      userId,
      scheduleId,
      seatNumbers: JSON.stringify(seatNumbers),
      passengerCount: passengers.length,
      totalAmount,
      status: 'pending',
      passengers: JSON.stringify(passengers)
    });

    schedule.availableSeats -= passengers.length;
    await schedule.save();

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: { booking: { id: booking.id, bookingReference: booking.bookingReference, status: booking.status, totalAmount: booking.totalAmount } }
    });
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ success: false, message: 'Booking failed', error: error.message });
  }
});

router.get('/my-bookings', authenticate, async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      where: { userId: req.user.id },
      include: [{ model: Schedule, include: [{ model: Bus, attributes: ['busType', 'registrationNumber'] }] }],
      order: [['createdAt', 'DESC']]
    });

    const results = bookings.map(booking => ({
      id: booking.id,
      bookingReference: booking.bookingReference,
      status: booking.status,
      totalAmount: booking.totalAmount,
      passengerCount: booking.passengerCount,
      seatNumbers: JSON.parse(booking.seatNumbers),
      passengers: JSON.parse(booking.passengers),
      travelDate: booking.Schedule ? booking.Schedule.travelDate : null,
      departureTime: booking.Schedule ? booking.Schedule.departureTime : null
    }));

    res.json({ success: true, data: { bookings: results } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch bookings', error: error.message });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: [{ model: Schedule, include: [{ model: Bus }] }]
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    res.json({ success: true, data: { booking } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch booking', error: error.message });
  }
});

router.post('/:id/cancel', authenticate, async (req, res) => {
  try {
    const booking = await Booking.findOne({ where: { id: req.params.id, userId: req.user.id } });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Booking already cancelled' });
    }

    if (booking.status === 'paid' || booking.status === 'completed') {
      return res.status(400).json({ success: false, message: 'Cannot cancel paid booking' });
    }

    const schedule = await Schedule.findByPk(booking.scheduleId);
    if (schedule) {
      schedule.availableSeats += booking.passengerCount;
      await schedule.save();
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({ success: true, message: 'Booking cancelled successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to cancel booking', error: error.message });
  }
});

module.exports = router;
