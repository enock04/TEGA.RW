import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import axios from 'axios';
import { Bus, MapPin, Calendar, Users, Search, ArrowRight, BusFront } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export default function Home({ user, setUser }) {
  const router = useRouter();
  const [departure, setDeparture] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStations();
  }, []);

  const fetchStations = async () => {
    try {
      const res = await axios.get(`${API_URL}/search/stations`);
      if (res.data.success) {
        setStations(res.data.data.stations);
      }
    } catch (error) {
      console.error('Failed to fetch stations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (departure && destination && date) {
      router.push(`/search?departure=${departure}&destination=${destination}&date=${date}`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <div>
      <header className="header">
        <div className="container header-content">
          <Link href="/" className="logo">
            <BusFront size={28} style={{ display: 'inline', marginRight: '8px' }} />
            IBTRS
          </Link>
          <nav className="nav">
            {user ? (
              <>
                <Link href="/dashboard" className="nav-link">My Dashboard</Link>
                <Link href="/tickets" className="nav-link">My Tickets</Link>
                <span style={{ color: 'var(--text-light)' }}>Welcome, {user.firstName}</span>
                <button onClick={handleLogout} className="btn btn-outline">Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" className="nav-link">Login</Link>
                <Link href="/register" className="btn btn-primary">Register</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <section className="hero">
        <h1>Book Bus Tickets Online</h1>
        <p>Travel across Rwanda comfortably and securely. Book your bus tickets in seconds.</p>
      </section>

      <div className="container">
        <div className="search-box">
          <form onSubmit={handleSearch} className="search-form">
            <div className="input-group">
              <label><MapPin size={16} /> From</label>
              <select value={departure} onChange={(e) => setDeparture(e.target.value)} required>
                <option value="">Select departure</option>
                {!loading && stations.map((station) => (
                  <option key={station.id} value={station.name}>{station.name}</option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label><MapPin size={16} /> To</label>
              <select value={destination} onChange={(e) => setDestination(e.target.value)} required>
                <option value="">Select destination</option>
                {!loading && stations.map((station) => (
                  <option key={station.id} value={station.name}>{station.name}</option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label><Calendar size={16} /> Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required min={new Date().toISOString().split('T')[0]} />
            </div>
            <button type="submit" className="btn btn-primary">
              <Search size={20} style={{ marginRight: '8px' }} />
              Search Buses
            </button>
          </form>
        </div>

        <div style={{ marginTop: '60px', marginBottom: '60px' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '40px' }}>How It Works</h2>
          <div className="dashboard-grid">
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ width: '60px', height: '60px', background: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Search color="white" size={28} />
              </div>
              <h3>Search Routes</h3>
              <p style={{ color: 'var(--text-light)', marginTop: '8px' }}>Find available buses for your preferred route and date</p>
            </div>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ width: '60px', height: '60px', background: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Users color="white" size={28} />
              </div>
              <h3>Book Tickets</h3>
              <p style={{ color: 'var(--text-light)', marginTop: '8px' }}>Select seats and enter passenger details</p>
            </div>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ width: '60px', height: '60px', background: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Bus color="white" size={28} />
              </div>
              <h3>Travel</h3>
              <p style={{ color: 'var(--text-light)', marginTop: '8px' }}>Receive your ticket and enjoy your journey</p>
            </div>
          </div>
        </div>
      </div>

      <footer style={{ background: '#1e293b', color: 'white', padding: '40px 0', marginTop: '60px' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <p>&copy; 2024 IBTRS - Internet Bus Ticket Reservation System</p>
          <p style={{ opacity: 0.7, marginTop: '8px' }}>Made for Rwanda</p>
        </div>
      </footer>
    </div>
  );
}

