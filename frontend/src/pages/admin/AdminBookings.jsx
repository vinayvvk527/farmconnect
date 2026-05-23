import { useEffect, useState } from 'react'
import api from '../../api/axios'

const STATUS_COLORS = {
  PENDING:'bg-yellow-100 text-yellow-700', CONFIRMED:'bg-blue-100 text-blue-700',
  IN_PROGRESS:'bg-orange-100 text-orange-700', COMPLETED:'bg-green-100 text-green-700',
  CANCELLED:'bg-red-100 text-red-700',
}

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    api.get('/admin/bookings').then(r => setBookings(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-center py-12 text-gray-400">Loading...</p>

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h2 className="text-xl font-bold text-blue-800 mb-5">All Bookings ({bookings.length})</h2>
      {bookings.length === 0 ? (
        <p className="text-center text-gray-400 py-10">No bookings yet.</p>
      ) : (
        <div className="space-y-3">
          {bookings.map(b => (
            <div key={b.id} className="bg-white rounded-xl border p-4 shadow-sm text-sm">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-semibold text-gray-800">
                    {b.serviceType === 'MACHINERY' ? `🚜 ${b.machinery?.name}` : `💧 ${b.sprayingService?.name}`}
                  </div>
                  <div className="text-gray-500 mt-0.5">
                    👨‍🌾 {b.user?.name || b.user?.phone} → 🚜 {b.provider?.name}
                  </div>
                  <div className="text-gray-400">📅 {b.scheduledDate} · ₹{b.totalPrice}</div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[b.status]}`}>
                  {b.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
