
-- IBTRS Database Initialization Script
-- PostgreSQL 14+

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE,
  password VARCHAR(255),
  role VARCHAR(20) DEFAULT 'passenger' CHECK (role IN ('passenger', 'staff', 'admin')),
  agency_id UUID,
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP,
  otp VARCHAR(6),
  otp_expires TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Agencies Table
CREATE TABLE IF NOT EXISTS agencies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(255),
  address TEXT,
  logo VARCHAR(500),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add foreign key after agencies is created
ALTER TABLE users ADD CONSTRAINT fk_user_agency FOREIGN KEY (agency_id) REFERENCES agencies(id);

-- Stations Table
CREATE TABLE IF NOT EXISTS stations (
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

-- Routes Table
CREATE TABLE IF NOT EXISTS routes (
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

-- Buses Table
CREATE TABLE IF NOT EXISTS buses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  plate_number VARCHAR(20) UNIQUE NOT NULL,
  model VARCHAR(100),
  capacity INTEGER NOT NULL,
  bus_type VARCHAR(50) DEFAULT 'standard',
  agency_id UUID REFERENCES agencies(id),
  amenities JSONB,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'inactive')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Schedules Table
CREATE TABLE IF NOT EXISTS schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  route_id UUID REFERENCES routes(id),
  bus_id UUID REFERENCES buses(id),
  travel_date DATE NOT NULL,
  departure_time TIME NOT NULL,
  arrival_time TIME NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  available_seats INTEGER NOT NULL,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'departed', 'completed')),
  days_of_week JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_schedule UNIQUE (route_id, bus_id, travel_date, departure_time)
);

-- Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_reference VARCHAR(20) UNIQUE NOT NULL,
  user_id UUID REFERENCES users(id),
  schedule_id UUID REFERENCES schedules(id),
  passengers JSONB NOT NULL,
  seat_numbers JSONB NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled', 'failed')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tickets Table
CREATE TABLE IF NOT EXISTS tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_number VARCHAR(20) UNIQUE NOT NULL,
  booking_id UUID REFERENCES bookings(id),
  user_id UUID REFERENCES users(id),
  schedule_id UUID REFERENCES schedules(id),
  passenger_name VARCHAR(255) NOT NULL,
  passenger_phone VARCHAR(20),
  seat_number INTEGER NOT NULL,
  status VARCHAR(20) DEFAULT 'valid' CHECK (status IN ('valid', 'used', 'cancelled')),
  used_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Payments Table
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  transaction_id VARCHAR(50) UNIQUE NOT NULL,
  booking_id UUID REFERENCES bookings(id),
  user_id UUID REFERENCES users(id),
  amount DECIMAL(10,2) NOT NULL,
  payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('momo', 'airtel', 'card')),
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  currency VARCHAR(3) DEFAULT 'RWF',
  external_reference VARCHAR(100),
  callback_data JSONB,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Indexes
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_agencies_name ON agencies(name);
CREATE INDEX IF NOT EXISTS idx_stations_name ON stations(name);
CREATE INDEX IF NOT EXISTS idx_stations_province ON stations(province);
CREATE INDEX IF NOT EXISTS idx_routes_origin ON routes(origin_station_id);
CREATE INDEX IF NOT EXISTS idx_routes_destination ON routes(destination_station_id);
CREATE INDEX IF NOT EXISTS idx_buses_agency ON buses(agency_id);
CREATE INDEX IF NOT EXISTS idx_schedules_route ON schedules(route_id);
CREATE INDEX IF NOT EXISTS idx_schedules_date ON schedules(travel_date);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_schedule ON bookings(schedule_id);
CREATE INDEX IF NOT EXISTS idx_bookings_reference ON bookings(booking_reference);
CREATE INDEX IF NOT EXISTS idx_tickets_booking ON tickets(booking_id);
CREATE INDEX IF NOT EXISTS idx_tickets_user ON tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_tickets_number ON tickets(ticket_number);
CREATE INDEX IF NOT EXISTS idx_payments_booking ON payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_transaction ON payments(transaction_id);

-- Seed Data: Stations (Rwanda Major Stations)
INSERT INTO stations (name, code, province, district, is_hub) VALUES
('Kigali Bus Station', 'KGL', 'Kigali City', 'Nyarugenge', true),
('Rubavu Station', 'RVB', 'Rubavu', 'Rubavu', true),
('Ruhengeri Station', 'RHG', 'Ruhengeri', 'Musanze', true),
('Butare Station', 'BUT', 'Butare', 'Huye', true),
('Muhanga Station', 'MHG', 'Muhanga', 'Muhanga', false),
('Nyagatare Station', 'NYT', 'Nyagatare', 'Nyagatare', true),
('Gisenyi Station', 'GSY', 'Rubavu', 'Rubavu', false),
('Kibuye Station', 'KBY', 'Kibuye', 'Kibuye', false),
('Cyangugu Station', 'CYG', 'Cyangugu', 'Rusizi', true),
('Ruhango Station', 'RHG2', 'Ruhango', 'Ruhango', false)
ON CONFLICT (code) DO NOTHING;

-- Seed Data: Agencies
INSERT INTO agencies (name, phone, email, address, status) VALUES
('Rwanda Bus Services', '+250788123456', 'info@rbs.rw', 'Kigali', 'active'),
('Volcano Express', '+250788234567', 'info@volcano.rw', 'Kigali', 'active'),
('Intercity Transport', '+250788345678', 'info@intercity.rw', 'Kigali', 'active'),
('Rwanda Coaches', '+250788456789', 'info@coach.rw', 'Kigali', 'active')
ON CONFLICT DO NOTHING;

-- Seed Data: Routes
INSERT INTO routes (name, origin_station_id, destination_station_id, distance, base_price)
SELECT 
  s1.name || ' - ' || s2.name,
  s1.id,
  s2.id,
  CASE 
    WHEN s1.code = 'KGL' AND s2.code = 'RVB' THEN 160
    WHEN s1.code = 'KGL' AND s2.code = 'RHG' THEN 110
    WHEN s1.code = 'KGL' AND s2.code = 'BUT' THEN 130
    WHEN s1.code = 'KGL' AND s2.code = 'NYT' THEN 230
    WHEN s1.code = 'RVB' AND s2.code = 'RHG' THEN 70
    ELSE 100
  END,
  CASE 
    WHEN s1.code = 'KGL' AND s2.code = 'RVB' THEN 5000
    WHEN s1.code = 'KGL' AND s2.code = 'RHG' THEN 3500
    WHEN s1.code = 'KGL' AND s2.code = 'BUT' THEN 4000
    WHEN s1.code = 'KGL' AND s2.code = 'NYT' THEN 7000
    WHEN s1.code = 'RVB' AND s2.code = 'RHG' THEN 2500
    ELSE 3000
  END
FROM stations s1, stations s2
WHERE s1.id < s2.id
AND s1.code IN ('KGL', 'RVB', 'RHG', 'BUT', 'NYT')
AND s2.code IN ('KGL', 'RVB', 'RHG', 'BUT', 'NYT')
LIMIT 10
ON CONFLICT DO NOTHING;

-- Seed Data: Admin User (password: admin123)
INSERT INTO users (first_name, last_name, phone, email, password, role, is_active)
VALUES ('Admin', 'User', '+250788000000', 'admin@ibtrs.rw', '$2a$10$X7QnKj5xP5Y5Y5Y5Y5Y5Y5O5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5', 'admin', true)
ON CONFLICT (phone) DO NOTHING;

-- Seed Data: Buses
INSERT INTO buses (plate_number, model, capacity, bus_type, agency_id, status)
SELECT 
  'RAB ' || i || 'A',
  'Toyota Hiace',
  50,
  'standard',
  a.id,
  'active'
FROM agencies a
CROSS JOIN generate_series(1, 2) i
WHERE a.name = 'Rwanda Bus Services'
LIMIT 5
ON CONFLICT (plate_number) DO NOTHING;

-- Display seed results
SELECT 'Database initialized successfully!' as message;


