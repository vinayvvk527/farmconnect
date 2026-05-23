import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'

const METHODS = [
  { value: 'UPI',        icon: '📲', label: 'UPI (GPay / PhonePe / Paytm)' },
  { value: 'CARD',       icon: '💳', label: 'Debit / Credit Card' },
  { value: 'NETBANKING', icon: '🏦', label: 'Net Banking' },
  { value: 'CASH',       icon: '💵', label: 'Pay Cash to Provider' },
]

export default function PaymentPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking]   = useState(null)
  const [method, setMethod]     = useState('UPI')
  const [loading, setLoading]   = useState(false)
  const [pageLoad, setPageLoad] = useState(true)
  const [error, setError]       = useState('')
  const [success, setSuccess]   = useState(null)

  useEffect(() => {
    api.get(`/bookings/${id}`)
      .then(r => setBooking(r.data))
      .catch(() => navigate('/bookings'))
      .finally(() => setPageLoad(false))
  }, [id])

  async function handlePay() {
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/payments/confirm', { bookingId: id, method })
      setSuccess(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Payment failed')
    } finally {
      setLoading(false)
    }
  }

  if (pageLoad) return <p className="text-center py-12 text-gray-400">Loading...</p>
  if (!booking) return null

  const serviceName = booking.serviceType === 'MACHINERY'
    ? booking.machinery?.name
    : booking.sprayingService?.name

  if (success) return (
    <div className="max-w-md mx-auto px-4 py-12 text-center">
      <div className="text-6xl mb-4">✅</div>
      <h2 className="text-2xl font-bold text-green-700 mb-2">Payment Successful!</h2>
      <p className="text-gray-500 mb-1">Transaction ID: <strong>{success.transactionId}</strong></p>
      <p className="text-gray-500 mb-6">Your booking is now <strong>confirmed</strong>. Both you and the provider have been notified.</p>
      <button onClick={() => navigate(`/bookings/${id}`)}
        className="bg-green-700 hover:bg-green-800 text-white px-8 py-3 rounded-lg font-semibold transition">
        View Booking
      </button>
    </div>
  )

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      <button onClick={() => navigate(-1)} className="text-sm text-gray-500 mb-4 hover:text-gray-700">← Back</button>

      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm mb-5">
        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Booking Summary</p>
        <h2 className="font-bold text-gray-800 text-lg">{serviceName}</h2>
        <p className="text-sm text-gray-500">📅 {booking.scheduledDate}</p>
        {booking.serviceType === 'SPRAYING' && (
          <p className="text-sm text-gray-500">🌱 {booking.cropType} · {booking.areaInAcres} acres</p>
        )}
        <div className="mt-3 text-2xl font-bold text-green-700">₹{booking.totalPrice}</div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm mb-5">
        <p className="text-sm font-semibold text-gray-700 mb-3">Choose Payment Method</p>
        <div className="space-y-2">
          {METHODS.map(m => (
            <label key={m.value}
              className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition ${
                method === m.value ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'
              }`}>
              <input type="radio" name="method" value={m.value}
                checked={method === m.value} onChange={() => setMethod(m.value)}
                className="accent-green-600" />
              <span className="text-lg">{m.icon}</span>
              <span className="text-sm text-gray-700">{m.label}</span>
            </label>
          ))}
        </div>
      </div>

      {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-yellow-700 mb-4">
        🔒 This is a simulated payment for demo purposes. No real money will be charged.
      </div>

      <button onClick={handlePay} disabled={loading}
        className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-4 rounded-xl text-lg transition disabled:opacity-50">
        {loading ? 'Processing...' : `Pay ₹${booking.totalPrice}`}
      </button>
    </div>
  )
}
