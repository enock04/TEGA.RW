
# IBTRS - Internet Bus Ticket Reservation System

A complete full-stack web application for inter-provincial bus ticket booking in Rwanda. The system allows passengers to search, book, and pay for bus tickets online using Mobile Money (MTN MoMo, Airtel Money) or bank cards.

## Features

### For Passengers
- 🔍 Search buses by departure, destination, and date
- 💺 Select seats with real-time availability
- 📱 Book tickets for multiple passengers
- 💳 Pay via MTN MoMo, Airtel Money, or Bank Card
- 🎫 Receive digital tickets with QR codes
- 📲 Get SMS/Email notifications

### For Bus Agencies
- 🚌 Manage fleet and schedules
- 📊 View bookings and manifests
- 💰 Update pricing and availability

### For Administrators
- ⚙️ System configuration
- 📈 Revenue and booking reports
- 👥 User and agency management

## Tech Stack

- **Frontend**: Next.js 14 (React 18)
- **Backend**: Node.js + Express.js
- **Database**: PostgreSQL 14+
- **Cache**: Redis
- **Payment**: MTN MoMo, Airtel Money APIs
- **Deployment**: Docker, nginx

## Quick Start (Docker)

### Prerequisites
- Docker
- Docker Compose

### Steps

1. Clone the repository:
```bash
git clone <repository-url>
cd TEGA.RW
```

2. Create environment file:
```bash
cp backend/.env.example backend/.env
```

3. Start the application:
```bash
docker-compose up -d
```

4. Access the application:
- Frontend: http://localhost:3001
- Backend API: http://localhost:3000/api
- Admin: http://localhost:3001/admin

## Manual Setup

### Backend Setup

1. Navigate to backend:
```bash
cd backend
npm install
```

2. Create `.env` file:
```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ibtrs
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret
```

3. Start PostgreSQL and create database:
```sql
CREATE DATABASE ibtrs;
```

4. Run the server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to frontend:
```bash
cd frontend
npm install
```

2. Create `.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

3. Start the development server:
```bash
npm run dev
```

## Project Structure

```
TEGA.RW/
├── backend/
│   ├── src/
│   │   ├── database/      # Database config & migrations
│   │   ├── models/        # Sequelize models
│   │   ├── routes/        # API route handlers
│   │   ├── middleware/     # Auth & validation middleware
│   │   ├── utils/         # Helper functions
│   │   └── index.js       # Server entry point
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/         # Next.js pages
│   │   ├── styles/        # CSS styles
│   │   └── components/    # React components
│   ├── Dockerfile
│   └── package.json
├── docs/
│   ├── ARCHITECTURE.md    # System architecture
│   ├── DATABASE_SCHEMA.md # Database design
│   └── API.md            # API documentation
├── docker-compose.yml
├── nginx.conf
└── README.md
```

## Default Login Credentials

### Admin Account
- Phone: +250788000000
- Password: admin123

### Test Stations
- Kigali (KGL)
- Rubavu (RVB)
- Ruhengeri (RHG)
- Butare (BUT)
- Nyagatare (NYT)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login with password
- `POST /api/auth/otp` - Request OTP
- `POST /api/auth/otp/verify` - Verify OTP

### Search
- `GET /api/search/stations` - Get all stations
- `GET /api/search/search` - Search buses
- `GET /api/search/schedule/:id/seats` - Get seat availability

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/my-bookings` - Get user's bookings
- `DELETE /api/bookings/:id` - Cancel booking

### Payments
- `POST /api/payments/initiate` - Initiate payment
- `POST /api/payments/callback` - Payment callback

### Tickets
- `GET /api/tickets` - Get user's tickets
- `GET /api/tickets/:ticketNumber` - Get ticket details

### Admin
- `GET /api/admin/dashboard` - Dashboard stats
- `GET/POST/PUT/DELETE /api/admin/*` - CRUD operations

## Payment Integration

### MTN MoMo Setup
1. Register at [MTN Developer Portal](https://momodeveloper.mtn.com/)
2. Create application and get API key
3. Update `.env` with:
```
MTN_MOMO_API_URL=https://sandbox.momodeveloper.mtn.com
MTN_MOMO_COLLECTION_KEY=your_key
MTN_MOMO_COLLECTION_SECRET=your_secret
```

### Airtel Money Setup
1. Register at [Airtel Africa](https://openapi.airtel.africa/)
2. Get API credentials
3. Update `.env` with:
```
AIRTEL_MONEY_API_URL=https://openapi.airtel.africa
AIRTEL_MONEY_CLIENT_ID=your_client_id
AIRTEL_MONEY_CLIENT_SECRET=your_client_secret
```

## Security Features

- JWT Authentication
- Password Hashing (bcrypt)
- HTTPS/TLS Encryption
- Input Validation
- SQL Injection Prevention
- CORS Protection
- Rate Limiting

## Performance

- Supports 1000+ concurrent users
- Redis caching for seat availability
- Database connection pooling
- Real-time synchronization

## Deployment

### Production with Docker

1. Build images:
```bash
docker-compose -f docker-compose.yml build
```

2. Run in production mode:
```bash
docker-compose -f docker-compose.yml up -d
```

### Cloud Deployment (AWS)

See `docs/ARCHITECTURE.md` for detailed cloud deployment architecture.

## License

MIT License - See LICENSE file for details

## Support

For issues and questions:
- Email: support@ibtrs.rw
- Phone: +250788000000

---

Built with ❤️ for Rwanda's transportation sector


