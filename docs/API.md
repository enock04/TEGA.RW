# IBTRS REST API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
All protected endpoints require JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Response Format
```json
{
  "success": true,
  "message": "Success message",
  "data": {
    // Response data
  }
}
```

## Error Response
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error"
}
```

---

## Authentication Endpoints

### Register
**POST** `/auth/register`

Request:
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+250788123456",
  "email": "john@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": "uuid",
      "firstName": "John",
      "lastName": "Doe",
      "phone": "+250788123456",
      "role": "passenger"
    }
  }
}
```

### Login
**POST** `/auth/login`

Request:
```json
{
  "phone": "+250788123456",
  "password": "password123"
}
```

Response:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt-token",
    "user": {
      "id": "uuid",
      "firstName": "John",
      "lastName": "Doe",
      "phone": "+250788123456",
      "role": "passenger"
    }
  }
}
```

### Request OTP
**POST** `/auth/otp`

Request:
```json
{
  "phone": "+250788123456"
}
```

Response:
```json
{
  "success": true,
  "message": "OTP sent to your phone"
}
```

### Verify OTP
**POST** `/auth/otp/verify`

Request:
```json
{
  "phone": "+250788123456",
  "otp": "123456"
}
```

Response:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt-token",
    "user": {...}
  }
}
```

---

## Search Endpoints

### Get All Stations
**GET** `/search/stations`

Response:
```json
{
  "success": true,
  "data": {
    "stations": [
      {
        "id": "uuid",
        "name": "Kigali Bus Station",
        "code": "KGL",
        "province": "Kigali City",
        "district": "Nyarugenge",
        "isHub": true
      }
    ]
  }
}
```

### Search Buses
**GET** `/search/search?departure=Kigali&destination=Rubavu&date=2024-12-25`

Query Parameters:
- `departure` (required): Departure station name
- `destination` (required): Destination station name
- `date` (required): Travel date (YYYY-MM-DD)
- `page`: Page number (default: 1)
- `limit`: Results per page (default: 20)

Response:
```json
{
  "success": true,
  "data": {
    "schedules": [
      {
        "id": "uuid",
        "departureTime": "08:00:00",
        "arrivalTime": "11:00:00",
        "travelDate": "2024-12-25",
        "price": 5000,
        "availableSeats": 20,
        "bus": {
          "id": "uuid",
          "registrationNumber": "RAB 123A",
          "busType": "Standard",
          "capacity": 50
        },
        "agency": {
          "id": "uuid",
          "name": "Rwanda Bus Services"
        }
      }
    ]
  }
}
```

### Get Schedule Details
**GET** `/search/schedule/:id`

Response:
```json
{
  "success": true,
  "data": {
    "schedule": {
      "id": "uuid",
      "departureTime": "08:00:00",
      "arrivalTime": "11:00:00",
      "price": 5000,
      "availableSeats": 20,
      ...
    }
  }
}
```

### Get Seat Availability
**GET** `/search/schedule/:id/seats`

Response:
```json
{
  "success": true,
  "data": {
    "seats": [
      { "number": 1, "available": true, "position": "window" },
      { "number": 2, "available": false, "position": "aisle" }
    ],
    "availableCount": 20
  }
}
```

---

## Booking Endpoints

### Create Booking
**POST** `/bookings`

Headers: `Authorization: Bearer <token>`

Request:
```json
{
  "scheduleId": "uuid",
  "seatNumbers": [1, 2, 3],
  "passengers": [
    { "name": "John Doe", "phone": "+250788123456" },
    { "name": "Jane Doe", "phone": "+250788234567" }
  ]
}
```

Response:
```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "booking": {
      "id": "uuid",
      "bookingReference": "BK241225001234",
      "totalAmount": 15000,
      "status": "pending",
      "passengers": [...],
      "seatNumbers": [...]
    }
  }
}
```

### Get My Bookings
**GET** `/bookings/my-bookings`

Headers: `Authorization: Bearer <token>`

Response:
```json
{
  "success": true,
  "data": {
    "bookings": [
      {
        "id": "uuid",
        "bookingReference": "BK241225001234",
        "totalAmount": 15000,
        "status": "paid",
        "Schedule": {...}
      }
    ]
  }
}
```

### Get Booking Details
**GET** `/bookings/:id`

Headers: `Authorization: Bearer <token>`

Response:
```json
{
  "success": true,
  "data": {
    "booking": {...}
  }
}
```

### Cancel Booking
**DELETE** `/bookings/:id`

Headers: `Authorization: Bearer <token>`

Response:
```json
{
  "success": true,
  "message": "Booking cancelled successfully"
}
```

---

## Payment Endpoints

### Initiate Payment
**POST** `/payments/initiate`

Headers: `Authorization: Bearer <token>`

Request:
```json
{
  "bookingId": "uuid",
  "paymentMethod": "momo"
}
```

Response:
```json
{
  "success": true,
  "message": "Payment initiated",
  "data": {
    "transactionId": "TXN123456",
    "amount": 15000,
    "paymentMethod": "momo"
  }
}
```

### Payment Callback
**POST** `/payments/callback`

Request (from payment provider):
```json
{
  "transactionId": "TXN123456",
  "status": "success",
  "reference": "MOMO-REF-001"
}
```

Response:
```json
{
  "success": true,
  "message": "Callback processed"
}
```

### Get Payment History
**GET** `/payments/history`

Headers: `Authorization: Bearer <token>`

Response:
```json
{
  "success": true,
  "data": {
    "payments": [...]
  }
}
```

---

## Ticket Endpoints

### Get My Tickets
**GET** `/tickets`

Headers: `Authorization: Bearer <token>`

Response:
```json
{
  "success": true,
  "data": {
    "tickets": [
      {
        "id": "uuid",
        "ticketNumber": "TK241225001234",
        "passengerName": "John Doe",
        "seatNumber": 1,
        "status": "valid",
        "Schedule": {...}
      }
    ]
  }
}
```

### Get Ticket Details
**GET** `/tickets/:ticketNumber`

Headers: `Authorization: Bearer <token>`

Response:
```json
{
  "success": true,
  "data": {
    "ticket": {...},
    "qrCode": "data:image/png;base64,..."
  }
}
```

### Validate Ticket
**POST** `/tickets/validate/:ticketNumber`

Request:
```json
{
  // No body required
}
```

Response:
```json
{
  "success": true,
  "message": "Ticket validated",
  "valid": true,
  "data": {
    "ticket": {...}
  }
}
```

---

## Admin Endpoints

### Get Dashboard Stats
**GET** `/admin/dashboard`

Headers: `Authorization: Bearer <admin_token>`

Response:
```json
{
  "success": true,
  "data": {
    "totalBookings": 150,
    "totalRevenue": 750000,
    "totalUsers": 200,
    "totalAgencies": 10,
    "recentBookings": [...]
  }
}
```

### Create Agency
**POST** `/admin/agencies`

Headers: `Authorization: Bearer <admin_token>`

Request:
```json
{
  "name": "New Bus Company",
  "phone": "+250788123456",
  "email": "info@newbus.rw",
  "address": "Kigali"
}
```

### Manage Stations
**POST** `/admin/stations`
**GET** `/admin/stations`
**PUT** `/admin/stations/:id`
**DELETE** `/admin/stations/:id`

### Manage Routes
**POST** `/admin/routes`
**GET** `/admin/routes`
**PUT** `/admin/routes/:id`

### Manage Buses
**POST** `/admin/buses`
**GET** `/admin/buses`
**PUT** `/admin/buses/:id`

### Manage Schedules
**POST** `/admin/schedules`
**GET** `/admin/schedules`
**PUT** `/admin/schedules/:id`

### Get Revenue Report
**GET** `/admin/reports/revenue?startDate=2024-01-01&endDate=2024-12-31`

Headers: `Authorization: Bearer <admin_token>`

Response:
```json
{
  "success": true,
  "data": {
    "totalRevenue": 750000,
    "byPaymentMethod": {
      "momo": 500000,
      "airtel": 200000,
      "card": 50000
    },
    "payments": [...]
  }
}
```

### Get Bookings Report
**GET** `/admin/reports/bookings?startDate=2024-01-01&endDate=2024-12-31`

---

## Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 500 | Internal Server Error |

## Booking Status
- `pending`: Awaiting payment
- `paid`: Payment completed
- `cancelled`: Cancelled by user
- `failed`: Payment failed

## Ticket Status
- `valid`: Active ticket
- `used`: Ticket already used
- `cancelled`: Cancelled ticket

## Payment Status
- `pending`: Awaiting payment
- `completed`: Payment successful
- `failed`: Payment failed
- `refunded`: Payment refunded

