import { useEffect, useState } from 'react'
import api from '../../api/axios'

const STATUS_OPTIONS = ['CONFIRMED','IN_PROGRESS','COMPLETED','CANCELLED']
const STATUS_COLORS  = {
  PENDING:'bg-yellow-100 text-yellow-700', CONFIRMED:'bg-blue-100 text-blue-700',
  IN_PROGRESS:'bg-orange-100 text-orange-700', COMPLETED:'bg-green-100 text-green-700',
  CANCELLED:'bg-red-100 text-red-700',
}

export default function ProviderBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    api.get('/provider/bookings')
      .then(r => setBookings(r.data))
      .finally(() => setLoading(false))
  }, [])

  async function updateStatus(bookingId, status) {
    try {
      const res = await api.patch(`/provider/bookings/${bookingId}/status`, { status })
      setBookings(bs => bs.map(b => b.id === bookingId ? res.data : b))
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update')
    }
  }

  if (loading) return <p className="text-center py-12 text-gray-400">Loading...</p>

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h2 className="text-xl font-bold text-amber-800 mb-5">Incoming Bookings ({bookings.length})</h2>

      {bookings.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <div className="text-5xl mb-3">📋</div>
          <p>No bookings yet. Add services to start receiving bookings.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map(b => {
            const service = b.serviceType === 'MACHINERY'
              ? `🚜 ${b.machinery?.name}`
              : `💧 ${b.sprayingService?.name}`
            return (
              <div key={b.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="font-semibold text-gray-800">{service}</div>
                    <div className="text-sm text-gray-500 mt-0.5">
                      👨‍🌾 {b.user?.name || b.user?.phone} · 📅 {b.scheduledDate}
                    </div>
                    {b.serviceType === 'SPRAYING' && (
                      <div className="text-sm text-gray-500">
                        🌱 {b.cropType} · {b.areaInAcres} acres
                      </div>
                    )}
                    {b.farmerNotes && <div className="text-xs text-gray-400 mt-1">📝 {b.farmerNotes}</div>}
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-green-700">₹{b.totalPrice}</div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[b.status]}`}>
                      {b.status}
                    </span>
                  </div>
                </div>

                {/* Status update dropdown */}
                {b.status !== 'CANCELLED' && b.status !== 'COMPLETED' && (
                  <div className="flex gap-2 flex-wrap">
                    {STATUS_OPTIONS.filter(s => {
                      const order = ['CONFIRMED','IN_PROGRESS','COMPLETED','CANCELLED']
                      const cur   = ['PENDING','CONFIRMED','IN_PROGRESS','COMPLETED','CANCELLED'].indexOf(b.status)
                      const nxt   = order.indexOf(s)
                      return nxt >= 0
                    }).map(s => (
                      <button key={s} onClick={() => updateStatus(b.id, s)}
                        className="text-xs px-3 py-1 rounded-full border border-gray-300 hover:bg-gray-100 transition">
                        Mark as {s.replace('_',' ')}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
