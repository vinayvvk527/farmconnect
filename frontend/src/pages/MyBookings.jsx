import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

const STATUS_STYLES = {
  PENDING:     'bg-yellow-100 text-yellow-700',
  CONFIRMED:   'bg-blue-100 text-blue-700',
  IN_PROGRESS: 'bg-orange-100 text-orange-700',
  COMPLETED:   'bg-green-100 text-green-700',
  CANCELLED:   'bg-red-100 text-red-700',
}

const STATUS_LABELS = {
  PENDING:     '⏳ Pending',
  CONFIRMED:   '✅ Confirmed',
  IN_PROGRESS: '🔄 In Progress',
  COMPLETED:   '🎉 Completed',
  CANCELLED:   '❌ Cancelled',
}

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/bookings/my')
      .then(r => setBookings(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-center text-gray-400 py-12">Loading...</p>

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h2 className="text-xl font-bold text-green-800 mb-6">My Bookings</h2>

      {bookings.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-3">📋</div>
          <p>No bookings yet.</p>
          <Link to="/" className="text-green-600 hover:underline text-sm mt-2 inline-block">
            Book a service →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map(b => (
            <Link
              key={b.id}
              to={`/bookings/${b.id}`}
              className="block bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition"
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-semibold text-gray-800">
                    {b.serviceType === 'MACHINERY' ? '🚜 ' + b.machinery?.name : '💧 ' + b.sprayingService?.name}
                  </div>
                  <div className="text-sm text-gray-500 mt-0.5">
                    📅 {b.scheduledDate}
                  </div>
                  {b.serviceType === 'SPRAYING' && (
                    <div className="text-sm text-gray-500">
                      🌱 {b.cropType} · {b.areaInAcres} acres
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_STYLES[b.status]}`}>
                    {STATUS_LABELS[b.status]}
                  </span>
                  <div className="text-sm text-gray-500 mt-1">₹{b.totalPrice}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
