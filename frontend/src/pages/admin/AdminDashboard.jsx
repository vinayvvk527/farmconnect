import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data)).catch(() => {})
  }, [])

  const cards = stats ? [
    { label: 'Total Farmers',     value: stats.totalFarmers,    icon: '👨‍🌾', color: 'bg-green-50  border-green-200  text-green-700'  },
    { label: 'Total Providers',   value: stats.totalProviders,  icon: '🚜',  color: 'bg-amber-50  border-amber-200  text-amber-700'  },
    { label: 'Pending Approvals', value: stats.pendingProviders,icon: '⏳',  color: 'bg-red-50    border-red-200    text-red-700'    },
    { label: 'Total Bookings',    value: stats.totalBookings,   icon: '📋',  color: 'bg-blue-50   border-blue-200   text-blue-700'   },
  ] : []

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-blue-800 mb-1">Admin Dashboard 🛡️</h1>
      <p className="text-gray-500 mb-6">Platform overview</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {cards.map(c => (
          <div key={c.label} className={`rounded-xl border-2 p-4 ${c.color}`}>
            <div className="text-3xl mb-1">{c.icon}</div>
            <div className="text-2xl font-bold">{c.value}</div>
            <div className="text-xs font-medium mt-1">{c.label}</div>
          </div>
        ))}
      </div>

      {stats?.pendingProviders > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-5 flex items-center justify-between">
          <span className="text-red-700 font-medium">
            ⚠️ {stats.pendingProviders} provider(s) waiting for approval
          </span>
          <Link to="/admin/providers?status=PENDING"
            className="bg-red-600 text-white text-sm px-3 py-1.5 rounded-lg hover:bg-red-700">
            Review Now
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3">
        {[
          { to: '/admin/providers', icon: '🚜', label: 'Manage Providers', desc: 'Approve, reject and view all service providers' },
          { to: '/admin/bookings',  icon: '📋', label: 'All Bookings',     desc: 'View all farmer bookings across the platform'   },
          { to: '/admin/users',     icon: '👥', label: 'Farmers',          desc: 'View all registered farmers'                   },
        ].map(item => (
          <Link key={item.to} to={item.to}
            className="flex items-center gap-4 bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition">
            <span className="text-3xl">{item.icon}</span>
            <div>
              <div className="font-semibold text-gray-800">{item.label}</div>
              <div className="text-sm text-gray-500">{item.desc}</div>
            </div>
            <span className="ml-auto text-gray-400">›</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
