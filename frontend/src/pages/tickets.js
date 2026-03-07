import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Ticket as TicketIcon, QrCode, Calendar, Bus, MapPin, Clock } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export default function Tickets({ user, setUser }) {
  const router = useRouter();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    fetchTickets();
  }, [user]);

  const fetchTickets = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/tickets`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setTickets(res.data.data.tickets);
      }
    } catch (error) {
      toast.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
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
            <button onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); }} className="btn btn-outline">Logout</button>
          </nav>
        </div>
      </header>

      <div className="page">
        <div className="container">
          <h1 className="page-title">My Tickets</h1>
          
          {tickets.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '60px' }}>
              <TicketIcon size={48} color="var(--text-light)" style={{ marginBottom: '16px' }} />
              <h2>No tickets yet</h2>
              <p style={{ color: 'var(--text-light)', marginTop: '8px' }}>Book your first bus trip to see tickets here</p>
              <Link href="/" className="btn btn-primary" style={{ marginTop: '24px' }}>Search Buses</Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '24px' }}>
              {tickets.map((ticket) => (
                <div key={ticket.id} className="ticket">
                  <div className="ticket-header">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h3 style={{ marginBottom: '4px' }}>{ticket.Schedule?.Route?.origin?.name || 'Departure'} → {ticket.Schedule?.Route?.destination?.name || 'Arrival'}</h3>
                        <p style={{ opacity: 0.8 }}>{ticket.Schedule?.travelDate}</p>
                      </div>
                      <div style={{ background: 'white', padding: '8px', borderRadius: '8px' }}>
                        <QRCodeSVG value={ticket.ticketNumber} size={80} />
                      </div>
                    </div>
                  </div>
                  <div className="ticket-body">
                    <div className="ticket-row">
                      <span style={{ color: 'var(--text-light)' }}>Ticket Number</span>
                      <span style={{ fontWeight: '600', fontFamily: 'monospace' }}>{ticket.ticketNumber}</span>
                    </div>
                    <div className="ticket-row">
                      <span style={{ color: 'var(--text-light)' }}>Passenger</span>
                      <span style={{ fontWeight: '600' }}>{ticket.passengerName}</span>
                    </div>
                    <div className="ticket-row">
                      <span style={{ color: 'var(--text-light)' }}>Seat Number</span>
                      <span style={{ fontWeight: '600' }}>Seat {ticket.seatNumber}</span>
                    </div>
                    <div className="ticket-row">
                      <span style={{ color: 'var(--text-light)' }}>Departure Time</span>
                      <span style={{ fontWeight: '600' }}>{ticket.Schedule?.departureTime?.substring(0, 5)}</span>
                    </div>
                    <div className="ticket-row">
                      <span style={{ color: 'var(--text-light)' }}>Bus</span>
                      <span style={{ fontWeight: '600' }}>{ticket.Schedule?.Bus?.busType || 'Standard'}</span>
                    </div>
                    <div className="ticket-row">
                      <span style={{ color: 'var(--text-light)' }}>Status</span>
                      <span style={{ 
                        fontWeight: '600', 
                        color: ticket.status === 'valid' ? 'var(--success)' : ticket.status === 'used' ? 'var(--secondary)' : 'var(--danger)'
                      }}>
                        {ticket.status?.toUpperCase()}
                      </span>
                    </div>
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

