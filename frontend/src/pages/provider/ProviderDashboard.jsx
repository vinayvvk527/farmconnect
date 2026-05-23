import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'

export default function ProviderDashboard() {
  const [bookings, setBookings] = useState([])
  const name = localStorage.getItem('name') || 'Provider'

  useEffect(() => {
    api.get('/provider/bookings').then(r => setBookings(r.data)).catch(() => {})
  }, [])

  const pending    = bookings.filter(b => b.status === 'PENDING').length
  const confirmed  = bookings.filter(b => b.status === 'CONFIRMED').length
  const completed  = bookings.filter(b => b.status === 'COMPLETED').length
  const revenue    = bookings.filter(b => b.status === 'COMPLETED').reduce((s, b) => s + (b.totalPrice || 0), 0)

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-amber-800 mb-1">Welcome, {name}! 👋</h1>
      <p className="text-gray-500 mb-6">Manage your services and bookings</p>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {[
          { label: 'Pending Bookings', value: pending,   color: 'bg-yellow-50 border-yellow-200 text-yellow-700' },
          { label: 'Confirmed',        value: confirmed, color: 'bg-blue-50 border-blue-200 text-blue-700' },
          { label: 'Completed',        value: completed, color: 'bg-green-50 border-green-200 text-green-700' },
          { label: 'Total Revenue',    value: `₹${revenue.toLocaleString()}`, color: 'bg-purple-50 border-purple-200 text-purple-700' },
        ].map(s => (
          <div key={s.label} className={`rounded-xl border-2 p-4 ${s.color}`}>
            <div className="text-2xl font-bold">{s.value}</div>
            <div className="text-sm font-medium mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div className="space-y-3">
        <Link to="/provider/services"
          className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition">
          <span className="text-3xl">⚙️</span>
          <div>
            <div className="font-semibold text-gray-800">My Services</div>
            <div className="text-sm text-gray-500">Add / manage machinery and spraying services</div>
          </div>
          <span className="ml-auto text-gray-400">›</span>
        </Link>
        <Link to="/provider/bookings"
          className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition">
          <span className="text-3xl">📋</span>
          <div>
            <div className="font-semibold text-gray-800">Incoming Bookings</div>
            <div className="text-sm text-gray-500">View and manage bookings from farmers</div>
          </div>
          <span className="ml-auto text-gray-400">›</span>
        </Link>
      </div>
    </div>
  )
}
