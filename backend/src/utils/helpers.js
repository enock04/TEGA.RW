const crypto = require('crypto');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const generateBookingReference = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let reference = 'IBT-';
  for (let i = 0; i < 7; i++) {
    reference += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return reference;
};

const generateTicketNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TKT-${timestamp}-${random}`;
};

const generateTransactionId = () => {
  return `TXN-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
};

const generateQRCode = async (data) => {
  try {
    const qrCodeData = await QRCode.toDataURL(data, {
      width: 300,
      margin: 2,
      color: { dark: '#000000', light: '#ffffff' }
    });
    return qrCodeData;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw error;
  }
};

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (deg) => deg * (Math.PI / 180);

const formatCurrency = (amount, currency = 'RWF') => {
  return new Intl.NumberFormat('en-RW', { style: 'currency', currency }).format(amount);
};

const paginate = (page = 1, limit = 10) => {
  return { limit: parseInt(limit), offset: parseInt((page - 1) * limit) };
};

const formatPhoneNumber = (phone) => {
  let cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('250')) return '+' + cleaned;
  if (cleaned.startsWith('0')) return '+250' + cleaned.substring(1);
  if (cleaned.length === 9) return '+250' + cleaned;
  return '+' + cleaned;
};

const generateSeats = (capacity) => {
  const seats = [];
  const rows = Math.ceil(capacity / 2);
  for (let row = 1; row <= rows; row++) {
    seats.push({ number: (row * 2) - 1, position: 'window' });
    if (row * 2 <= capacity) seats.push({ number: row * 2, position: 'aisle' });
  }
  return seats;
};

module.exports = {
  generateOTP,
  generateBookingReference,
  generateTicketNumber,
  generateTransactionId,
  generateQRCode,
  calculateDistance,
  formatCurrency,
  paginate,
  formatPhoneNumber,
  generateSeats,
  uuidv4
};

