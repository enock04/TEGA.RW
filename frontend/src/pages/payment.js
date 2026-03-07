import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import axios from 'axios';
import toast from 'react-hot-toast';
import { CreditCard, Smartphone, Loader } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export default function Payment({ user, setUser }) {
  const router = useRouter();
  const { bookingId } = router.query;
  const [booking, setBooking] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('momo');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (!user) {
      router.push('/login?redirect=/payment?bookingId=' + bookingId);
      return;
    }
    if (bookingId) {
      fetchBooking();
    }
  }, [bookingId, user]);

  const fetchBooking = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/bookings/${bookingId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setBooking(res.data.data.booking);
      }
    } catch (error) {
      toast.error('Failed to load booking');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!phone) {
      toast.error('Please enter your phone number');
      return;
    }
    setProcessing(true);
    try {
      const token = localStorage.getItem('token');
      const initiateRes = await axios.post(
        `${API_URL}/payments/initiate`,
        { bookingId, paymentMethod },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (initiateRes.data.success) {
        toast.success('Payment initiated! Check your phone for prompt.');
        setTimeout(() => {
          router.push(`/tickets?bookingId=${bookingId}`);
        }, 3000);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment failed');
    } finally {
      setProcessing(false);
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
            <Link href="/booking" style={{ color: 'var(--primary)', textDecoration: 'none' }}>&larr; Back to Booking</Link>
          </div>

          <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div className="card">
              <h1 style={{ marginBottom: '24px', textAlign: 'center' }}>Complete Payment</h1>
              
              {booking && (
                <div style={{ marginBottom: '24px', padding: '16px', background: '#f8fafc', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ color: 'var(--text-light)' }}>Booking Reference</span>
                    <span style={{ fontWeight: '600' }}>{booking.bookingReference}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ color: 'var(--text-light)' }}>Passengers</span>
                    <span>{JSON.parse(booking.passengers || '[]').length}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '20px', fontWeight: '700' }}>
                    <span>Total Amount</span>
                    <span style={{ color: 'var(--primary)' }}>RWF {parseInt(booking.totalAmount).toLocaleString()}</span>
                  </div>
                </div>
              )}

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '12px', fontWeight: '500' }}>Payment Method</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <button
                    onClick={() => setPaymentMethod('momo')}
                    style={{
                      padding: '16px',
                      border: paymentMethod === 'momo' ? '2px solid var(--primary)' : '2px solid var(--border)',
                      borderRadius: '8px',
                      background: paymentMethod === 'momo' ? '#eff6ff' : 'white',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    <Smartphone size={20} />
                    MTN MoMo
                  </button>
                  <button
                    onClick={() => setPaymentMethod('airtel')}
                    style={{
                      padding: '16px',
                      border: paymentMethod === 'airtel' ? '2px solid var(--primary)' : '2px solid var(--border)',
                      borderRadius: '8px',
                      background: paymentMethod === 'airtel' ? '#eff6ff' : 'white',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    <Smartphone size={20} />
                    Airtel Money
                  </button>
                </div>
              </div>

              <div className="input-group">
                <label>Phone Number for Payment</label>
                <input
                  type="tel"
                  placeholder="+250..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
                <p style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '8px' }}>
                  You will receive a prompt on this number
                </p>
              </div>

              <button
                onClick={handlePayment}
                className="btn btn-primary btn-block"
                disabled={processing}
                style={{ padding: '16px' }}
              >
                {processing ? (
                  <>
                    <Loader size={20} className="spin" style={{ marginRight: '8px', animation: 'spin 1s linear infinite' }} />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard size={20} style={{ marginRight: '8px' }} />
                    Pay RWF {booking ? parseInt(booking.totalAmount).toLocaleString() : '0'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

