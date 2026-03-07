import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Bus, Ticket, Calendar, DollarSign, Users, ArrowRight } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export default function Dashboard({ user, setUser }) {
  const router = useRouter();
  const [stats, setStats] = useState({ totalBookings: 0, totalSpent: 0, upcomingTrips: 0 });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/bookings/my-bookings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        const bookings = res.data.data.bookings || [];
        setRecentBookings(bookings.slice(0, 5));
        setStats({
          totalBookings: bookings.length,
          totalSpent: bookings.filter(b => b.status === 'paid').reduce((sum, b) => sum + parseInt(b.totalAmount), 0),
          upcomingTrips: bookings.filter(b => b.status === 'paid' && new Date(b.Schedule?.travelDate) >= new Date()).length
        });
      }
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    router.push('/');
  };

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loading">
            <div className="spinner"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <header className="header">
        <div className="container header-content">
          <Link href="/" className="logo">IBTRS</Link>
          <nav className="nav">
            <Link href="/dashboard" className="nav-link">Dashboard</Link>
            <Link href="/tickets" className="nav-link">My Tickets</Link>
            <button onClick={handleLogout} className="btn btn-outline">Logout</button>
          </nav>
        </div>
      </header>

      <div className="page">
        <div className="container">
          <div style={{ marginBottom: '32px' }}>
            <h1 className="page-title">Welcome back, {user?.firstName}!</h1>
            <p style={{ color: 'var(--text-light)' }}>Manage your bookings and view your travel history</p>
          </div>

          <div className="dashboard-grid" style={{ marginBottom: '40px' }}>
            <div className="stat-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', background: '#eff6ff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bus size={24} color="var(--primary)" />
                </div>
                <div>
                  <div className="stat-value">{stats.totalBookings}</div>
                  <div className="stat-label">Total Bookings</div>
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', background: '#dcfce7', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Calendar size={24} color="var(--success)" />
                </div>
                <div>
                  <div className="stat-value">{stats.upcomingTrips}</div>
                  <div className="stat-label">Upcoming Trips</div>
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', background: '#fef3c7', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <DollarSign size={24} color="var(--warning)" />
                </div>
                <div>
                  <div className="stat-value">RWF {stats.totalSpent.toLocaleString()}</div>
                  <div className="stat-label">Total Spent</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2>Recent Bookings</h2>
            <Link href="/tickets" style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              View All <ArrowRight size={16} />
            </Link>
          </div>

          {recentBookings.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '60px' }}>
              <Ticket size={48} color="var(--text-light)" style={{ marginBottom: '16px' }} />
              <h2>No bookings yet</h2>
              <p style={{ color: 'var(--text-light)', marginTop: '8px' }}>Start planning your next trip</p>
              <Link href="/" className="btn btn-primary" style={{ marginTop: '24px' }}>Search Buses</Link>
            </div>
          ) : (
            <div className="bus-list">
              {recentBookings.map((booking) => (
                <div key={booking.id} className="bus-card">
                  <div className="bus-info">
                    <h3>Booking #{booking.bookingReference}</h3>
                    <div className="bus-details">
                      <span>{booking.Schedule?.travelDate}</span>
                      <span>{booking.Schedule?.departureTime?.substring(0, 5)}</span>
                      <span>{JSON.parse(booking.passengers || '[]').length} passenger(s)</span>
                    </div>
                  </div>
                  <div className="bus-price">
                    <div className="price">RWF {parseInt(booking.totalAmount).toLocaleString()}</div>
                    <div style={{ 
                      marginTop: '8px', 
                      padding: '4px 12px', 
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '600',
                      background: booking.status === 'paid' ? '#dcfce7' : booking.status === 'pending' ? '#fef3c7' : '#fee2e2',
                      color: booking.status === 'paid' ? '#166534' : booking.status === 'pending' ? '#92400e' : '#991b1b'
                    }}>
                      {booking.status?.toUpperCase()}
                    </div>
                    {booking.status === 'paid' && (
                      <Link href={`/tickets?bookingId=${booking.id}`} className="btn btn-outline" style={{ marginTop: '12px', padding: '8px 16px', fontSize: '14px' }}>
                        View Ticket
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: '60px', padding: '40px', background: 'linear-gradient(135deg, var(--primary) 0%, #1e40af 100%)', borderRadius: '16px', color: 'white', textAlign: 'center' }}>
            <h2 style={{ marginBottom: '12px' }}>Ready to travel?</h2>
            <p style={{ opacity: 0.9, marginBottom: '24px' }}>Book your next bus trip across Rwanda</p>
            <Link href="/" className="btn" style={{ background: 'white', color: 'var(--primary)' }}>Search Buses</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

