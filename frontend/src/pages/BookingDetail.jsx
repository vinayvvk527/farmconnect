import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'

const STATUS_STEPS  = ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED']
const STATUS_LABELS = {
  PENDING: 'Pending', CONFIRMED: 'Confirmed',
  IN_PROGRESS: 'In Progress', COMPLETED: 'Completed', CANCELLED: 'Cancelled',
}

export default function BookingDetail() {
  const { id } = useParams()
  const navigate  = useNavigate()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/bookings/${id}`)
      .then(r => setBooking(r.data))
      .catch(() => navigate('/bookings'))
      .finally(() => setLoading(false))
  }, [id])

  async function cancelBooking() {
    if (!confirm('Cancel this booking?')) return
    try {
      const res = await api.patch(`/bookings/${id}/cancel`)
      setBooking(res.data)
    } catch (err) {
      alert(err.response?.data?.error || 'Could not cancel')
    }
  }

  if (loading) return <p className="text-center py-12 text-gray-400">Loading...</p>
  if (!booking) return null

  const currentStep  = STATUS_STEPS.indexOf(booking.status)
  const isCancelled  = booking.status === 'CANCELLED'
  const isCompleted  = booking.status === 'COMPLETED'
  const isPending    = booking.status === 'PENDING'
  const serviceName  = booking.serviceType === 'MACHINERY'
    ? `🚜 ${booking.machinery?.name}`
    : `💧 ${booking.sprayingService?.name}`

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      <button onClick={() => navigate('/bookings')} className="text-sm text-gray-500 mb-4 hover:text-gray-700">
        ← My Bookings
      </button>

      {/* Summary */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm mb-5">
        <h2 className="text-lg font-bold text-gray-800">{serviceName}</h2>
        <div className="mt-3 space-y-1 text-sm text-gray-600">
          <p>📅 Scheduled: <strong>{booking.scheduledDate}</strong></p>
          <p>💰 Total: <strong>₹{booking.totalPrice}</strong></p>
          {booking.serviceType === 'SPRAYING' && <>
            <p>🌱 Crop: <strong>{booking.cropType}</strong></p>
            <p>📐 Area: <strong>{booking.areaInAcres} acres</strong></p>
          </>}
          {booking.farmerNotes && <p>📝 Notes: {booking.farmerNotes}</p>}
          {booking.payment && (
            <p className="text-green-600">✅ Paid via {booking.payment.method} · {booking.payment.transactionId}</p>
          )}
        </div>
      </div>

      {/* Payment CTA for PENDING bookings */}
      {isPending && !isCancelled && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-5">
          <p className="text-sm text-yellow-800 font-medium mb-3">
            ⚠️ Complete payment to confirm your booking
          </p>
          <button onClick={() => navigate(`/bookings/${id}/pay`)}
            className="w-full bg-green-700 hover:bg-green-800 text-white font-semibold py-2.5 rounded-lg transition">
            Pay ₹{booking.totalPrice} to Confirm
          </button>
        </div>
      )}

      {/* Status tracker */}
      {!isCancelled && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm mb-5">
          <h3 className="font-semibold text-gray-700 mb-4">Booking Status</h3>
          <div className="relative">
            {STATUS_STEPS.map((step, i) => (
              <div key={step} className="flex items-start mb-4 last:mb-0">
                <div className="flex flex-col items-center mr-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
                    i <= currentStep
                      ? 'bg-green-600 border-green-600 text-white'
                      : 'bg-white border-gray-300 text-gray-400'
                  }`}>
                    {i < currentStep ? '✓' : i + 1}
                  </div>
                  {i < STATUS_STEPS.length - 1 && (
                    <div className={`w-0.5 h-6 mt-1 ${i < currentStep ? 'bg-green-600' : 'bg-gray-200'}`} />
                  )}
                </div>
                <div className="pt-1.5">
                  <span className={`text-sm font-medium ${i <= currentStep ? 'text-green-700' : 'text-gray-400'}`}>
                    {STATUS_LABELS[step]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {isCancelled && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-5 text-red-700 text-sm font-medium">
          ❌ This booking was cancelled.
        </div>
      )}

      <div className="space-y-3">
        {isCompleted && !booking.review && (
          <Link to={`/bookings/${id}/review`} state={{ booking }}
            className="block text-center bg-amber-500 hover:bg-amber-600 text-white font-semibold py-3 rounded-lg transition">
            ⭐ Leave a Review
          </Link>
        )}
        {isPending && (
          <button onClick={cancelBooking}
            className="w-full border border-red-400 text-red-500 hover:bg-red-50 font-medium py-2 rounded-lg transition text-sm">
            Cancel Booking
          </button>
        )}
      </div>
    </div>
  )
}
