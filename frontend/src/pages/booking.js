import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import axios from 'axios';
import toast from 'react-hot-toast';
import { User, Phone, Mail, Calendar, Clock, Bus } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export default function Booking({ user, setUser }) {
  const router = useRouter();
  const { scheduleId } = router.query;
  const [schedule, setSchedule] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [passengers, setPassengers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    if (!user) {
      router.push('/login?redirect=/booking?scheduleId=' + scheduleId);
      return;
    }
    if (scheduleId) {
      fetchSchedule();
    }
  }, [scheduleId, user]);

  const fetchSchedule = async () => {
    setLoading(true);
    try {
      const [scheduleRes, seatsRes] = await Promise.all([
        axios.get(`${API_URL}/search/schedule/${scheduleId}`),
        axios.get(`${API_URL}/search/schedule/${scheduleId}/seats`)
      ]);
      if (scheduleRes.data.success && seatsRes.data.success) {
        setSchedule(scheduleRes.data.data.schedule || scheduleRes.data.data);
        setSeats(seatsRes.data.data.seats);
      }
    } catch (error) {
      toast.error('Failed to load schedule details');
    } finally {
      setLoading(false);
    }
  };

  const toggleSeat = (seat) => {
    if (!seat.available) return;
    if (selectedSeats.includes(seat.number)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seat.number));
      setPassengers(passengers.filter((_, i) => i !== selectedSeats.indexOf(seat.number)));
    } else {
      setSelectedSeats([...selectedSeats, seat.number]);
      setPassengers([...passengers, { name: '', phone: '' }]);
    }
  };

  const updatePassenger = (index, field, value) => {
    const updated = [...passengers];
    updated[index][field] = value;
    setPassengers(updated);
  };

  const handleBooking = async () => {
    if (selectedSeats.length === 0) {
      toast.error('Please select at least one seat');
      return;
    }
    if (passengers.some(p => !p.name || !p.phone)) {
      toast.error('Please fill in all passenger details');
      return;
    }

    setBookingLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `${API_URL}/bookings`,
        {
          scheduleId,
          seatNumbers: selectedSeats,
          passengers
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        router.push(`/payment?bookingId=${res.data.data.booking.id}`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed');
    } finally {
      setBookingLoading(false);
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
          </nav>
        </div>
      </header>

      <div className="page">
        <div className="container">
          <div style={{ marginBottom: '24px' }}>
            <Link href="/search" style={{ color: 'var(--primary)', textDecoration: 'none' }}>&larr; Back to Search</Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '24px' }}>
            <div>
              <div className="card" style={{ marginBottom: '24px' }}>
                <h2 style={{ marginBottom: '16px' }}>Select Seats</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' }}>
                  {seats.map((seat) => (
                    <button
                      key={seat.number}
                      onClick={() => toggleSeat(seat)}
                      disabled={!seat.available}
                      style={{
                        padding: '16px',
                        border: selectedSeats.includes(seat.number) ? '2px solid var(--primary)' : '2px solid var(--border)',
                        borderRadius: '8px',
                        background: !seat.available ? '#f1f5f9' : selectedSeats.includes(seat.number) ? '#eff6ff' : 'white',
                        cursor: seat.available ? 'pointer' : 'not-allowed',
                        opacity: seat.available ? 1 : 0.5
                      }}
                    >
                      <div style={{ fontWeight: '600' }}>{seat.number}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>{seat.position}</div>
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '24px', justifyContent: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '20px', height: '20px', border: '2px solid var(--primary)', borderRadius: '4px', background: '#eff6ff' }}></div>
                    <span style={{ fontSize: '14px' }}>Selected</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '20px', height: '20px', border: '2px solid var(--border)', borderRadius: '4px' }}></div>
                    <span style={{ fontSize: '14px' }}>Available</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '20px', height: '20px', border: '2px solid var(--border)', borderRadius: '4px', background: '#f1f5f9' }}></div>
                    <span style={{ fontSize: '14px' }}>Occupied</span>
                  </div>
                </div>
              </div>

              {selectedSeats.length > 0 && (
                <div className="card">
                  <h2 style={{ marginBottom: '16px' }}>Passenger Details</h2>
                  {selectedSeats.map((seatNum, index) => (
                    <div key={seatNum} style={{ marginBottom: '24px', paddingBottom: '24px', borderBottom: index < selectedSeats.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <h3 style={{ marginBottom: '12px', fontSize: '16px' }}>Passenger {index + 1} (Seat {seatNum})</h3>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div className="input-group">
                          <label>Full Name</label>
                          <input
                            type="text"
                            placeholder="Enter passenger name"
                            value={passengers[index]?.name || ''}
                            onChange={(e) => updatePassenger(index, 'name', e.target.value)}
                            required
                          />
                        </div>
                        <div className="input-group">
                          <label>Phone Number</label>
                          <input
                            type="tel"
                            placeholder="+250..."
                            value={passengers[index]?.phone || ''}
                            onChange={(e) => updatePassenger(index, 'phone', e.target.value)}
                            required
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                  <button onClick={handleBooking} className="btn btn-primary btn-block" disabled={bookingLoading}>
                    {bookingLoading ? 'Processing...' : `Book ${selectedSeats.length} Seat(s)`}
                  </button>
                </div>
              )}
            </div>

            <div>
              <div className="card" style={{ position: 'sticky', top: '100px' }}>
                <h3 style={{ marginBottom: '16px' }}>Trip Summary</h3>
                {schedule && (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                      <Bus size={24} color="var(--primary)" />
                      <div>
                        <div style={{ fontWeight: '600' }}>{schedule.Agency?.name || 'Bus Service'}</div>
                        <div style={{ fontSize: '14px', color: 'var(--text-light)' }}>{schedule.Bus?.busType || 'Standard'}</div>
                      </div>
                    </div>
                    <div style={{ marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <Clock size={16} style={{ color: 'var(--text-light)' }} />
                        <span>{schedule.departureTime?.substring(0, 5)} - {schedule.arrivalTime?.substring(0, 5)}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <Calendar size={16} style={{ color: 'var(--text-light)' }} />
                        <span>{schedule.travelDate}</span>
                      </div>
                    </div>
                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span>Seats</span>
                        <span>{selectedSeats.length} x RWF {parseInt(schedule.price).toLocaleString()}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '18px' }}>
                        <span>Total</span>
                        <span style={{ color: 'var(--primary)' }}>RWF {(selectedSeats.length * parseInt(schedule.price)).toLocaleString()}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

