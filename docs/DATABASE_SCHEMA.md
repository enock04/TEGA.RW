# IBTRS Database Schema

## Entity Relationship Diagram

```
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│    Users     │       │   Agencies   │       │   Stations   │
├──────────────┤       ├──────────────┤       ├──────────────┤
│ id (PK)      │◄──────│ id (PK)      │       │ id (PK)      │
│ firstName    │  1:N  │ name         │       │ name         │
│ lastName     │       │ phone        │       │ code         │
│ phone        │       │ email        │       │ province     │
│ email        │       │ address      │       │ district     │
│ password     │       │ status       │       │ location     │
│ role         │       │ createdAt    │       │ isHub        │
│ agencyId(FK) │       │ updatedAt    │       │ isActive     │
│ isActive     │       └──────────────┘       └───────┬──────┘
│ createdAt    │                                      │
│ updatedAt    │                                      │
└──────┬───────┘                                      │
       │                                              │
       │ 1:1                                          │ 1:N
       ▼                                              ▼
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│    Buses     │       │    Routes     │       │   Bookings    │
├──────────────┤       ├──────────────┤       ├──────────────┤
│ id (PK)      │◄──────│ id (PK)      │◄──────│ id (PK)       │
│ plateNumber  │  N:1  │ name         │ N:1   │ bookingRef   │
│ model        │       │ originId(FK) │       │ userId(FK)   │
│ capacity    │       │ destId(FK)   │       │ scheduleId(FK)│
│ busType     │       │ distance     │       │ passengers    │
│ agencyId(FK) │       │ basePrice    │       │ seatNumbers   │
│ status      │       │ isActive     │       │ totalAmount   │
│ amenities   │       │ createdAt    │       │ status        │
│ createdAt   │       └──────┬───────┘       │ createdAt    │
│ updatedAt   │              │               │ updatedAt    │
└──────────────┘              │               └──────┬───────┘
                              │                       │
                              │ 1:N                   │ 1:N
                              ▼                       ▼
                       ┌──────────────┐       ┌──────────────┐
                       │  Schedules   │       │   Tickets    │
                       ├──────────────┤       ├──────────────┤
                       │ id (PK)      │       │ id (PK)      │
                       │ routeId(FK)  │       │ ticketNumber │
                       │ busId(FK)    │◄──────│ bookingId(FK) │
                       │ travelDate   │  N:1  │ userId(FK)   │
                       │ departureTime│       │ scheduleId(FK)│
                       │ arrivalTime  │       │ passengerName│
                       │ price        │       │ passengerPhone│
                       │ availableSeats      │ seatNumber    │
                       │ status        │       │ status        │
                       │ daysOfWeek    │       │ usedAt        │
                       │ createdAt     │       │ createdAt    │
                       │ updatedAt     │       │ updatedAt    │
                       └───────────────┘       └───────────────┘
                               │
                               │ 1:N
                               ▼
                        ┌──────────────┐
                        │   Payments   │
                        ├──────────────┤
                        │ id (PK)      │
                        │ transactionId│
                        │ bookingId(FK)│
                        │ userId(FK)   │
                        │ amount       │
                        │ paymentMethod│
                        │ status       │
                        │ currency     │
                        │ externalRef  │
                        │ completedAt  │
                        │ createdAt    │
                        │ updatedAt    │
                        └──────────────┘
```

## Table Definitions

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE,
  password VARCHAR(255),
  role ENUM('passenger', 'staff', 'admin') DEFAULT 'passenger',
  agency_id UUID REFERENCES agencies(id),
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP,
  otp VARCHAR(6),
  otp_expires TIMESTAMP,
  password_reset_token VARCHAR(255),
  password_reset_expires TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

### Agencies Table
```sql
CREATE TABLE agencies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(255),
  address TEXT,
  logo VARCHAR(500),
  status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_agencies_name ON agencies(name);
CREATE INDEX idx_agencies_status ON agencies(status);
```

### Stations Table
```sql
CREATE TABLE stations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  code VARCHAR(10) UNIQUE,
  province VARCHAR(100),
  district VARCHAR(100),
  location TEXT,
  is_hub BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_stations_name ON stations(name);
CREATE INDEX idx_stations_province ON stations(province);
CREATE INDEX idx_stations_is_hub ON stations(is_hub);
```

### Routes Table
```sql
CREATE TABLE routes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  origin_station_id UUID REFERENCES stations(id),
  destination_station_id UUID REFERENCES stations(id),
  distance DECIMAL(10,2),
  base_price DECIMAL(10,2) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_route UNIQUE (origin_station_id, destination_station_id)
);

CREATE INDEX idx_routes_origin ON routes(origin_station_id);
CREATE INDEX idx_routes_destination ON routes(destination_station_id);
```

### Buses Table
```sql
CREATE TABLE buses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  plate_number VARCHAR(20) UNIQUE NOT NULL,
  model VARCHAR(100),
  capacity INTEGER NOT NULL,
  bus_type VARCHAR(50) DEFAULT 'standard',
  agency_id UUID REFERENCES agencies(id),
  amenities JSONB,
  status ENUM('active', 'maintenance', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_buses_agency ON buses(agency_id);
CREATE INDEX idx_buses_status ON buses(status);
CREATE INDEX idx_buses_plate ON buses(plate_number);
```

### Schedules Table
```sql
CREATE TABLE schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  route_id UUID REFERENCES routes(id),
  bus_id UUID REFERENCES buses(id),
  travel_date DATE NOT NULL,
  departure_time TIME NOT NULL,
  arrival_time TIME NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  available_seats INTEGER NOT NULL,
  status ENUM('active', 'cancelled', 'departed', 'completed') DEFAULT 'active',
  days_of_week JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_schedule UNIQUE (route_id, bus_id, travel_date, departure_time)
);

CREATE INDEX idx_schedules_route ON schedules(route_id);
CREATE INDEX idx_schedules_date ON schedules(travel_date);
CREATE INDEX idx_schedules_status ON schedules(status);
```

### Bookings Table
```sql
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_reference VARCHAR(20) UNIQUE NOT NULL,
  user_id UUID REFERENCES users(id),
  schedule_id UUID REFERENCES schedules(id),
  passengers JSONB NOT NULL,
  seat_numbers JSONB NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('pending', 'paid', 'cancelled', 'failed') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_schedule ON bookings(schedule_id);
CREATE INDEX idx_bookings_reference ON bookings(booking_reference);
CREATE INDEX idx_bookings_status ON bookings(status);
```

### Tickets Table
```sql
CREATE TABLE tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_number VARCHAR(20) UNIQUE NOT NULL,
  booking_id UUID REFERENCES bookings(id),
  user_id UUID REFERENCES users(id),
  schedule_id UUID REFERENCES schedules(id),
  passenger_name VARCHAR(255) NOT NULL,
  passenger_phone VARCHAR(20),
  seat_number INTEGER NOT NULL,
  status ENUM('valid', 'used', 'cancelled') DEFAULT 'valid',
  used_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tickets_booking ON tickets(booking_id);
CREATE INDEX idx_tickets_user ON tickets(user_id);
CREATE INDEX idx_tickets_number ON tickets(ticket_number);
CREATE INDEX idx_tickets_status ON tickets(status);
```

### Payments Table
```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  transaction_id VARCHAR(50) UNIQUE NOT NULL,
  booking_id UUID REFERENCES bookings(id),
  user_id UUID REFERENCES users(id),
  amount DECIMAL(10,2) NOT NULL,
  payment_method ENUM('momo', 'airtel', 'card') NOT NULL,
  status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
  currency VARCHAR(3) DEFAULT 'RWF',
  external_reference VARCHAR(100),
  callback_data JSONB,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payments_booking ON payments(booking_id);
CREATE INDEX idx_payments_user ON payments(user_id);
CREATE INDEX idx_payments_transaction ON payments(transaction_id);
CREATE INDEX idx_payments_status ON payments(status);
```

## Database Functions

### Generate Booking Reference
```sql
CREATE OR REPLACE FUNCTION generate_booking_reference()
RETURNS TRIGGER AS $$
DECLARE
  ref TEXT;
BEGIN
  ref := 'BK' || TO_CHAR(NOW(), 'YYMMDD') || LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
  NEW.booking_reference := ref;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER booking_reference_trigger
  BEFORE INSERT ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION generate_booking_reference();
```

### Generate Ticket Number
```sql
CREATE OR REPLACE FUNCTION generate_ticket_number()
RETURNS TRIGGER AS $$
DECLARE
  ticket TEXT;
BEGIN
  ticket := 'TK' || TO_CHAR(NOW(), 'YYMMDD') || LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
  NEW.ticket_number := ticket;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER ticket_number_trigger
  BEFORE INSERT ON tickets
  FOR EACH ROW
  EXECUTE FUNCTION generate_ticket_number();
```

### Update Available Seats
```sql
CREATE OR REPLACE FUNCTION update_available_seats()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'paid' AND OLD.status != 'paid' THEN
    UPDATE schedules 
    SET available_seats = available_seats - jsonb_array_length(NEW.seat_numbers::jsonb)
    WHERE id = NEW.schedule_id;
  ELSIF NEW.status = 'cancelled' AND OLD.status = 'paid' THEN
    UPDATE schedules 
    SET available_seats = available_seats + jsonb_array_length(NEW.seat_numbers::jsonb)
    WHERE id = NEW.schedule_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_seats_trigger
  AFTER UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_available_seats();
```

## Seed Data

### Sample Stations (Rwanda)
```sql
INSERT INTO stations (name, code, province, district, is_hub) VALUES
('Kigali Bus Station', 'KGL', 'Kigali City', 'Nyarugenge', true),
('Rubavu Station', 'RVB', 'Rubavu', 'Rubavu', true),
('Ruhengeri Station', 'RHG', 'Ruhengeri', 'Musanze', true),
('Butare Station', 'BUT', 'Butare', 'Huye', true),
('Akagera Station', 'AKG', 'Kigali City', 'Kicukiro', false),
('Muhanga Station', 'MHG', 'Muhanga', 'Muhanga', false),
('Nyagatare Station', 'NYT', 'Nyagatare', 'Nyagatare', true),
('Gisenyi Station', 'GSY', 'Rubavu', 'Rubavu', false);
```

### Sample Agencies
```sql
INSERT INTO agencies (name, phone, email, address, status) VALUES
('Rwanda Bus Services', '+250788123456', 'info@rbs.rw', 'Kigali', 'active'),
('Volcano Express', '+250788234567', 'info@volcano.rw', 'Kigali', 'active'),
('Intercity Transport', '+250788345678', 'info@intercity.rw', 'Kigali', 'active'),
('Rwanda Coaches', '+250788456789', 'info@coach.rw', 'Kigali', 'active');
```

## Views

### Booking with Details View
```sql
CREATE VIEW v_bookings_with_details AS
SELECT 
  b.id,
  b.booking_reference,
  u.first_name || ' ' || u.last_name as passenger_name,
  u.phone as passenger_phone,
  s.travel_date,
  s.departure_time,
  st_origin.name as departure_station,
  st_dest.name as destination_station,
  b.total_amount,
  b.status,
  b.created_at
FROM bookings b
JOIN users u ON b.user_id = u.id
JOIN schedules s ON b.schedule_id = s.id
JOIN routes r ON s.route_id = r.id
JOIN stations st_origin ON r.origin_station_id = st_origin.id
JOIN stations st_dest ON r.destination_station_id = st_dest.id;
```

### Revenue Report View
```sql
CREATE VIEW v_revenue_report AS
SELECT 
  DATE(p.completed_at) as date,
  COUNT(DISTINCT p.id) as transaction_count,
  SUM(p.amount) as total_revenue,
  p.payment_method,
  a.name as agency_name
FROM payments p
JOIN bookings b ON p.booking_id = b.id
JOIN schedules s ON b.schedule_id = s.id
JOIN routes r ON s.route_id = r.id
JOIN agencies a ON r.agency_id = a.id
WHERE p.status = 'completed'
GROUP BY DATE(p.completed_at), p.payment_method, a.name;
```

