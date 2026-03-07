# IBTRS System Architecture

## Overview
The Internet Bus Ticket Reservation System (IBTRS) is a full-stack web application designed for inter-provincial bus travel in Rwanda. The system enables passengers to search, book, and pay for bus tickets online.

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐│
│  │   Web App   │  │ Mobile Web  │  │   Admin     │  │    Staff Portal      ││
│  │  (Next.js)  │  │  (Next.js)  │  │  (Next.js)  │  │     (Next.js)        ││
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘│
└─────────┼────────────────┼────────────────┼────────────────────┼───────────┘
          │                │                │                    │
          └────────────────┴────────┬───────┴────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                             API GATEWAY LAYER                               │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                     Load Balancer (nginx)                               ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                    Express.js REST API                                   ││
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐ ││
│  │  │  Auth    │ │  Search  │ │ Booking  │ │ Payment  │ │   Tickets    │ ││
│  │  │  API     │ │   API    │ │   API    │ │   API    │ │     API      │ ││
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────────┘ ││
│  └─────────────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────────┘
                                   │
          ┌────────────────────────┼────────────────────────┐
          │                        │                        │
          ▼                        ▼                        ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────────────────┐
│  PAYMENT GATEWAY│    │    CACHE        │    │      DATABASE LAYER          │
│  ┌────────────┐ │    │  ┌───────────┐  │    │  ┌─────────────────────────┐ │
│  │ MTN MoMo  │ │    │  │   Redis   │  │    │  │    PostgreSQL           │ │
│  ├────────────┤ │    │  │           │  │    │  │                         │ │
│  │ Airtel    │ │    │  │ Session   │  │    │  │  - Users                │ │
│  │ Money     │ │    │  │ Cache     │  │    │  │  - Agencies             │ │
│  ├────────────┤ │    │  └───────────┘  │    │  │  - Buses                 │ │
│  │ Bank Card │ │    │                 │    │  │  - Routes                │ │
│  └────────────┘ │    │                 │    │  │  - Schedules             │ │
└─────────────────┘    └─────────────────┘    │  │  - Bookings              │ │
                                               │  │  - Tickets               │ │
                                               │  │  - Payments              │ │
                                               │  └─────────────────────────┘ │
                                               └─────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         NOTIFICATION LAYER                                  │
│  ┌─────────────────┐                  ┌───────────────────────────────────┐│
│  │   SMS Gateway   │                  │       Email Service (SMTP)        ││
│  │ (Africa's      │                  │                                   ││
│  │  Talking)      │                  │                                   ││
│  └─────────────────┘                  └───────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Frontend
- **Framework**: Next.js 14 (React 18)
- **Styling**: CSS Modules / Tailwind CSS
- **State Management**: React Context + Hooks
- **HTTP Client**: Axios
- **QR Code**: qrcode.react

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **ORM**: Sequelize
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator

### Database
- **Primary**: PostgreSQL 14+
- **Cache**: Redis (for session management and real-time seat availability)

### Payment Integration
- MTN MoMo API
- Airtel Money API
- Bank Card Gateway (Stripe/PayPal placeholder)

### Infrastructure
- **Container**: Docker
- **Cloud**: AWS / DigitalOcean / Heroku
- **Load Balancer**: nginx
- **Process Manager**: PM2

## System Components

### 1. User Management Module
- Registration with phone number and email
- Login with password or OTP
- Role-based access control (Passenger, Staff, Admin)
- JWT token-based authentication

### 2. Bus Search Module
- Station search and autocomplete
- Route search by departure/destination
- Real-time schedule availability
- Seat availability synchronization

### 3. Booking Module
- Multi-passenger booking
- Seat selection with real-time availability
- Booking confirmation and reference generation
- Booking status management

### 4. Payment Module
- Mobile Money integration (MTN, Airtel)
- Payment callback handling
- Transaction history
- Refund support

### 5. Ticket Generation Module
- Unique ticket number generation
- QR code generation for each ticket
- SMS/Email notification
- Ticket validation for boarding

### 6. Admin Module
- Agency management
- Route and schedule management
- Bus fleet management
- Reports and analytics

## Security Features

1. **HTTPS/TLS**: All communications encrypted
2. **JWT Authentication**: Secure token-based auth
3. **Password Hashing**: bcrypt with salt
4. **Input Validation**: Server-side validation
5. **SQL Injection Prevention**: Parameterized queries via Sequelize
6. **CORS Protection**: Configured allowed origins
7. **Rate Limiting**: API rate limiting enabled
8. **Seat Locking**: Prevents double booking with Redis

## Performance Considerations

1. **Horizontal Scaling**: Stateless API design
2. **Caching**: Redis for frequently accessed data
3. **Database Indexing**: Optimized queries
4. **Connection Pooling**: Database connection pool
5. **CDN**: Static assets served via CDN
6. **Real-time Sync**: Socket.io for live seat updates

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            AWS/Cloud Deployment                             │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    Route 53 (DNS)                                    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                        │
│                                    ▼                                        │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    Application Load Balancer                         │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                        │
│          ┌─────────────────────────┼─────────────────────────┐          │
│          │                         │                         │          │
│          ▼                         ▼                         ▼          │
│  ┌───────────────┐         ┌───────────────┐         ┌───────────────┐  │
│  │  EC2 Instance │         │  EC2 Instance │         │  EC2 Instance │  │
│  │   (Backend 1) │         │   (Backend 2) │         │   (Backend 3) │  │
│  └───────────────┘         └───────────────┘         └───────────────┘  │
│          │                         │                         │          │
│          └─────────────────────────┼─────────────────────────┘          │
│                                    │                                        │
│          ┌─────────────────────────┼─────────────────────────┐          │
│          │                         │                         │          │
│          ▼                         ▼                         ▼          │
│  ┌───────────────┐         ┌───────────────┐         ┌───────────────┐  │
│  │   RDS Postgres│         │   ElastiCache │         │      S3       │  │
│  │   (Database)  │         │    (Redis)     │         │  (Static)     │  │
│  └───────────────┘         └───────────────┘         └───────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Sequence Diagrams

### Booking Flow
```
Passenger              System                  Database              Payment
   │                      │                        │                     │
   │  1. Search Bus       │                        │                     │
   │─────────────────────>│                        │                     │
   │                      │  2. Query Schedules    │                     │
   │                      │───────────────────────>│                     │
   │                      │<───────────────────────│                     │
   │<─────────────────────│                        │                     │
   │  3. Display Results │                        │                     │
   │                      │                        │                     │
   │  4. Select Seats    │                        │                     │
   │─────────────────────│                        │                     │
   │                      │  5. Lock Seats (Redis)│                     │
   │                      │───────>│               │                     │
   │                      │<───────│               │                     │
   │  6. Enter Passenger │        │                        │             │
   │    Details           │        │                        │             │
   │─────────────────────>│        │                        │             │
   │                      │  7. Create Booking    │                     │
   │                      │───────────────────────>│                     │
   │                      │<───────────────────────│                     │
   │  8. Payment Page    │                        │                     │
   │<─────────────────────│                        │                     │
   │                      │                        │                     │
   │  9. Initiate Payment│                        │                     │
   │─────────────────────│───────────────────────>│                     │
   │                      │                        │──────>│             │
   │                      │                        │<──────│             │
   │                      │  10. Payment Callback │       │             │
   │                      │<─────────────────────│───────│             │
   │                      │                        │       │             │
   │                      │  11. Generate Tickets │       │             │
   │                      │───────────────────────>│       │             │
   │                      │<───────────────────────│       │             │
   │  12. Success +      │                        │       │             │
   │     Ticket          │                        │       │             │
   │<────────────────────│                        │       │             │
```

## API Endpoints Summary

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/otp
- POST /api/auth/forgot-password

### Search
- GET /api/search/stations
- GET /api/search/search
- GET /api/search/schedule/:id/seats

### Bookings
- POST /api/bookings
- GET /api/bookings/my-bookings
- GET /api/bookings/:id
- DELETE /api/bookings/:id

### Payments
- POST /api/payments/initiate
- POST /api/payments/callback
- GET /api/payments/history

### Tickets
- GET /api/tickets
- GET /api/tickets/:ticketNumber
- POST /api/tickets/validate/:ticketNumber

### Admin
- GET /api/admin/dashboard
- CRUD /api/admin/agencies
- CRUD /api/admin/stations
- CRUD /api/admin/routes
- CRUD /api/admin/buses
- CRUD /api/admin/schedules
- GET /api/admin/reports/*

## Conclusion

This architecture provides a scalable, secure, and maintainable system for bus ticket reservation in Rwanda. The system supports 1000+ concurrent users with real-time seat synchronization and handles Mobile Money and card payments seamlessly.

