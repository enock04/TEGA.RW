import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import axios from 'axios';
import toast from 'react-hot-toast';
import { MapPin, Calendar, Clock, Users, ArrowRight, Bus as BusIcon } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export default function Search({ user }) {
  const router = useRouter();
  const { departure, destination, date } = router.query;
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (departure && destination && date) {
      searchBuses();
    }
  }, [departure, destination, date]);

  const searchBuses = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/search/search`, {
        params: { departure, destination, date }
      });
      if (res.data.success) {
        setSchedules(res.data.data.schedules);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (time) => {
    return time ? time.substring(0, 5) : '';
  };

  const formatPrice = (price) => {
    return price ? `RWF ${parseInt(price).toLocaleString()}` : 'RWF 0';
  };

  return (
    <div>
      <header className="header">
        <div className="container header-content">
          <Link href="/" className="logo">IBTRS</Link>
          <nav className="nav">
            {user ? (
              <>
                <Link href="/dashboard" className="nav-link">Dashboard</Link>
                <Link href="/tickets" className="nav-link">My Tickets</Link>
              </>
            ) : (
              <Link href="/login" className="btn btn-primary">Login</Link>
            )}
          </nav>
        </div>
      </header>

      <div className="page">
        <div className="container">
          <div style={{ marginBottom: '24px' }}>
            <Link href="/" style={{ color: 'var(--primary)', textDecoration: 'none' }}>&larr; Back to Home</Link>
          </div>

          <div className="card" style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                <div>
                  <span style={{ color: 'var(--text-light)', fontSize: '14px' }}>From</span>
                  <p style={{ fontWeight: '600' }}>{departure}</p>
                </div>
                <ArrowRight size={24} color="var(--primary)" />
                <div>
                  <span style={{ color: 'var(--text-light)', fontSize: '14px' }}>To</span>
                  <p style={{ fontWeight: '600' }}>{destination}</p>
                </div>
              </div>
              <div>
                <span style={{ color: 'var(--text-light)', fontSize: '14px' }}>Date</span>
                <p style={{ fontWeight: '600' }}>{date}</p>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
            </div>
          ) : schedules.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '60px' }}>
              <BusIcon size={48} color="var(--text-light)" style={{ marginBottom: '16px' }} />
              <h2>No buses found</h2>
              <p style={{ color: 'var(--text-light)', marginTop: '8px' }}>Try different dates or routes</p>
              <Link href="/" className="btn btn-primary" style={{ marginTop: '24px' }}>Search Again</Link>
            </div>
          ) : (
            <div className="bus-list">
              {schedules.map((schedule) => (
                <div key={schedule.id} className="bus-card">
                  <div className="bus-info">
                    <h3>{schedule.agency?.name || 'Bus Service'}</h3>
                    <div className="bus-details">
                      <span><Clock size={14} style={{ marginRight: '4px' }} />{formatTime(schedule.departureTime)} - {formatTime(schedule.arrivalTime)}</span>
                      <span><Users size={14} style={{ marginRight: '4px' }} />{schedule.availableSeats} seats left</span>
                      <span>{schedule.bus?.busType || 'Standard'}</span>
                    </div>
                  </div>
                  <div className="bus-price">
                    <div className="price">{formatPrice(schedule.price)}</div>
                    <div className="seats-available">{schedule.availableSeats} seats available</div>
                    <Link href={`/booking?scheduleId=${schedule.id}`} className="btn btn-primary" style={{ marginTop: '12px' }}>
                      Select Seats
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

