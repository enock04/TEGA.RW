const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Booking, Payment, Schedule, Ticket, Bus } = require('../models');
const { authenticate } = require('../middleware/auth');
const { generateTransactionId, generateTicketNumber } = require('../utils/helpers');

router.post('/initiate', authenticate, async (req, res) => {
  try {
    const { bookingId, paymentMethod } = req.body;
    const booking = await Booking.findOne({ where: { id: bookingId, userId: req.user.id }, include: [{ model: Schedule }] });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.status !== 'pending') return res.status(400).json({ success: false, message: 'Booking is not pending payment' });
    if (!['momo', 'airtel', 'card'].includes(paymentMethod)) return res.status(400).json({ success: false, message: 'Invalid payment method' });
    const transactionId = generateTransactionId();
    const payment = await Payment.create({ transactionId: transactionId, bookingId: booking.id, userId: req.user.id, amount: booking.totalAmount, paymentMethod: paymentMethod, status: 'pending', currency: 'RWF' });
    res.json({ success: true, message: 'Payment initiated', data: { transactionId: payment.transactionId, amount: payment.amount, paymentMethod: payment.paymentMethod } });
  } catch (error) {
    console.error('Payment initiation error:', error);
    res.status(500).json({ success: false, message: 'Failed to initiate payment', error: error.message });
  }
});

router.post('/callback', async (req, res) => {
  try {
    const { transactionId, status, reference } = req.body;
    const payment = await Payment.findOne({ where: { transactionId: transactionId }, include: [{ model: Booking }] });
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    payment.status = status === 'success' ? 'completed' : 'failed';
    payment.externalReference = reference || null;
    payment.completedAt = status === 'success' ? new Date() : null;
    await payment.save();
    if (status === 'success') {
      const booking = payment.Booking;
      booking.status = 'paid';
      await booking.save();
      const passengers = JSON.parse(booking.passengers);
      const seatNumbers = JSON.parse(booking.seatNumbers);
      for (let i = 0; i < passengers.length; i++) {
        const ticketNumber = generateTicketNumber();
        await Ticket.create({ ticketNumber: ticketNumber, bookingId: booking.id, userId: booking.userId, scheduleId: booking.scheduleId, passengerName: passengers[i].name, passengerPhone: passengers[i].phone, seatNumber: seatNumbers[i], status: 'valid' });
      }
    }
    res.json({ success: true, message: 'Callback processed' });
  } catch (error) {
    console.error('Payment callback error:', error);
    res.status(500).json({ success: false, message: 'Callback processing failed', error: error.message });
  }
});

router.get('/history', authenticate, async (req, res) => {
  try {
    const payments = await Payment.findAll({ where: { userId: req.user.id }, include: [{ model: Booking }], order: [['createdAt', 'DESC']] });
    res.json({ success: true, data: { payments } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch payment history', error: error.message });
  }
});

module.exports = router;
