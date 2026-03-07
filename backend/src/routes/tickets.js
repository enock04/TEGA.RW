const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const { Ticket, Booking, Schedule, Bus, Route, Station } = require('../models');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, async (req, res) => {
  try {
    const tickets = await Ticket.findAll({
      where: { userId: req.user.id },
      include: [{ model: Schedule, include: [{ model: Bus }, { model: Route, include: [Station, Station] }] }],
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, data: { tickets } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch tickets', error: error.message });
  }
});

router.get('/:ticketNumber', authenticate, async (req, res) => {
  try {
    const ticket = await Ticket.findOne({
      where: { ticketNumber: req.params.ticketNumber, userId: req.user.id },
      include: [{ model: Schedule, include: [{ model: Bus }, { model: Route, include: [Station, Station] }] }]
    });
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
    const qrCode = await QRCode.toDataURL(ticket.ticketNumber);
    res.json({ success: true, data: { ticket, qrCode } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch ticket', error: error.message });
  }
});

router.get('/booking/:bookingId', authenticate, async (req, res) => {
  try {
    const tickets = await Ticket.findAll({
      where: { bookingId: req.params.bookingId, userId: req.user.id },
      include: [{ model: Schedule, include: [{ model: Bus }, { model: Route, include: [Station, Station] }] }]
    });
    const ticketsWithQR = await Promise.all(tickets.map(async (ticket) => {
      const qrCode = await QRCode.toDataURL(ticket.ticketNumber);
      return { ...ticket.toJSON(), qrCode };
    }));
    res.json({ success: true, data: { tickets: ticketsWithQR } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch booking tickets', error: error.message });
  }
});

router.post('/validate/:ticketNumber', async (req, res) => {
  try {
    const { ticketNumber } = req.params;
    const ticket = await Ticket.findOne({
      where: { ticketNumber },
      include: [{ model: Schedule, include: [{ model: Bus }, { model: Route }] }]
    });
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found', valid: false });
    if (ticket.status === 'used') return res.status(400).json({ success: false, message: 'Ticket already used', valid: false });
    if (ticket.status === 'cancelled') return res.status(400).json({ success: false, message: 'Ticket cancelled', valid: false });
    ticket.status = 'used';
    ticket.usedAt = new Date();
    await ticket.save();
    res.json({ success: true, message: 'Ticket validated', valid: true, data: { ticket } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to validate ticket', error: error.message });
  }
});

module.exports = router;

