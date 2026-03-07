import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import axios from 'axios';
import toast from 'react-hot-toast';
import { LayoutDashboard, Bus, Route as RouteIcon, Calendar, Users, DollarSign, Settings } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export default function AdminDashboard({ user, setUser }) {
  const router = useRouter();
  const [stats, setStats] = useState({ totalBookings: 0, totalRevenue: 0, totalUsers: 0, totalAgencies: 0 });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      router.push('/login');
      return;
    }
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setStats({
          totalBookings: res.data.data.totalBookings,
          totalRevenue: res.data.data.totalRevenue,
          totalUsers: res.data.data.totalUsers,
          totalAgencies: res.data.data.totalAgencies
        });
        setRecentBookings(res.data.data.recentBookings || []);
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
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ width: '260px', background: '#1e293b', color: 'white', padding: '24px' }}>
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '700' }}>IBTRS Admin</h2>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            onClick={() => setActiveTab('dashboard')}
            style={{ padding: '12px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'dashboard' ? '#2563eb' : 'transparent', color: 'white', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px' }}
          >
            <LayoutDashboard size={20} /> Dashboard
          </button>
          <button
            onClick={() => setActiveTab('agencies')}
            style={{ padding: '12px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'agencies' ? '#2563eb' : 'transparent', color: 'white', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px' }}
          >
            <Bus size={20} /> Agencies
          </button>
          <button
            onClick={() => setActiveTab('routes')}
            style={{ padding: '12px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'routes' ? '#2563eb' : 'transparent', color: 'white', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px' }}
          >
            <RouteIcon size={20} /> Routes
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            style={{ padding: '12px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'bookings' ? '#2563eb' : 'transparent', color: 'white', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px' }}
          >
            <Calendar size={20} /> Bookings
          </button>
          <button
            onClick={() => setActiveTab('users')}
            style={{ padding: '12px 16px', borderRadius: '8px', border: 'none', background: activeTab === 'users' ? '#2563eb' : 'transparent', color: 'white', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px' }}
          >
            <Users size={20} /> Users
          </button>
          <hr style={{ borderColor: '#334155', margin: '16px 0' }} />
          <Link href="/" style={{ padding: '12px 16px', borderRadius: '8px', border: 'none', background: 'transparent', color: 'white', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
            <Settings size={20} /> Back to Site
          </Link>
        </nav>
      </aside>

      <main style={{ flex: 1, padding: '32px', background: '#f8fafc' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px' }}>Admin Dashboard</h1>
          <button onClick={handleLogout} className="btn btn-outline">Logout</button>
        </div>

        <div className="dashboard-grid" style={{ marginBottom: '40px' }}>
          <div className="stat-card">
            <div className="stat-value">{stats.totalBookings}</div>
            <div className="stat-label">Total Bookings</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">RWF {parseInt(stats.totalRevenue || 0).toLocaleString()}</div>
            <div className="stat-label">Total Revenue</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.totalUsers}</div>
            <div className="stat-label">Total Users</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.totalAgencies}</div>
            <div className="stat-label">Bus Agencies</div>
          </div>
        </div>

        <div className="card">
          <h2 style={{ marginBottom: '16px' }}>Recent Bookings</h2>
          {recentBookings.length === 0 ? (
            <p style={{ color: 'var(--text-light)' }}>No bookings yet</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border)' }}>
                  <th style={{ textAlign: 'left', padding: '12px' }}>Reference</th>
                  <th style={{ textAlign: 'left', padding: '12px' }}>User</th>
                  <th style={{ textAlign: 'left', padding: '12px' }}>Amount</th>
                  <th style={{ textAlign: 'left', padding: '12px' }}>Status</th>
                  <th style={{ textAlign: 'left', padding: '12px' }}>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((booking) => (
                  <tr key={booking.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px' }}>{booking.bookingReference}</td>
                    <td style={{ padding: '12px' }}>{booking.User?.firstName} {booking.User?.lastName}</td>
                    <td style={{ padding: '12px' }}>RWF {parseInt(booking.totalAmount).toLocaleString()}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '12px', background: booking.status === 'paid' ? '#dcfce7' : '#fef3c7', color: booking.status === 'paid' ? '#166534' : '#92400e' }}>
                        {booking.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>{new Date(booking.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}

