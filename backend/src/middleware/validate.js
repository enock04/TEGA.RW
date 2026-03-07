const { validationResult, body, param, query } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

const userValidation = {
  register: [
    body('firstName').trim().notEmpty().withMessage('First name is required').isLength({ max: 100 }),
    body('lastName').trim().notEmpty().withMessage('Last name is required').isLength({ max: 100 }),
    body('phone').trim().notEmpty().withMessage('Phone number is required').matches(/^\+?[2-9]\d{1,14}$/),
    body('email').optional().isEmail().withMessage('Invalid email format').isLength({ max: 255 }),
    body('password').notEmpty().withMessage('Password is required').isLength({ min: 6, max: 50 }),
    validate
  ],
  login: [
    body('phone').trim().notEmpty().withMessage('Phone number is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validate
  ],
  otpLogin: [
    body('phone').trim().notEmpty().withMessage('Phone number is required'),
    body('otp').trim().notEmpty().withMessage('OTP is required').isLength({ min: 6, max: 6 }),
    validate
  ],
  updateProfile: [
    body('firstName').optional().trim().isLength({ max: 100 }),
    body('lastName').optional().trim().isLength({ max: 100 }),
    body('email').optional().isEmail().withMessage('Invalid email format').isLength({ max: 255 }),
    validate
  ]
};

const bookingValidation = {
  create: [
    body('scheduleId').isUUID().withMessage('Invalid schedule ID'),
    body('passengerName').trim().notEmpty().withMessage('Passenger name is required').isLength({ max: 255 }),
    body('passengerPhone').trim().notEmpty().withMessage('Passenger phone is required').matches(/^\+?[2-9]\d{1,14}$/),
    body('passengerEmail').optional().isEmail().withMessage('Invalid email format'),
    body('seatNumber').isInt({ min: 1 }).withMessage('Valid seat number is required'),
    body('travelDate').isISO8601().withMessage('Valid travel date is required'),
    validate
  ]
};

const searchValidation = {
  search: [
    query('departure').trim().notEmpty().withMessage('Departure station is required'),
    query('destination').trim().notEmpty().withMessage('Destination station is required'),
    query('date').isISO8601().withMessage('Valid travel date is required'),
    validate
  ]
};

const paymentValidation = {
  initiate: [
    body('bookingId').isUUID().withMessage('Invalid booking ID'),
    body('paymentMethod').isIn(['momo_mtn', 'momo_airtel', 'bank_card', 'bank_transfer']).withMessage('Invalid payment method'),
    body('phone').trim().notEmpty().withMessage('Phone number is required for payment'),
    validate
  ]
};

module.exports = {
  validate,
  userValidation,
  bookingValidation,
  searchValidation,
  paymentValidation
};

