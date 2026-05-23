import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const roles = [
  {
    title: 'Farmer',
    icon: '👨‍🌾',
    desc: 'Browse and book farm services near you',
    color: 'border-green-400 hover:bg-green-50',
    path: '/login',
    role: 'FARMER',
  },
  {
    title: 'Service Provider',
    icon: '🚜',
    desc: 'Offer machinery, spraying and other farm services',
    color: 'border-amber-400 hover:bg-amber-50',
    path: '/provider/login',
    role: 'PROVIDER',
  },
  {
    title: 'Admin',
    icon: '🛡️',
    desc: 'Manage providers, bookings and platform operations',
    color: 'border-blue-400 hover:bg-blue-50',
    path: '/admin/login',
    role: 'ADMIN',
  },
]

export default function RoleSelect() {
  const navigate = useNavigate()

  // Auto-redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem('token')
    const role  = localStorage.getItem('role')
    if (!token) return
    if (role === 'FARMER')   navigate('/home')
    if (role === 'PROVIDER') navigate('/provider/dashboard')
    if (role === 'ADMIN')    navigate('/admin/dashboard')
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-50 to-white px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="text-6xl mb-3">🌾</div>
          <h1 className="text-3xl font-bold text-green-800">FarmConnect</h1>
          <p className="text-gray-500 mt-2">Connecting farmers with farm services</p>
        </div>

        <p className="text-center text-gray-600 font-medium mb-4">Who are you?</p>

        <div className="space-y-3">
          {roles.map(r => (
            <button
              key={r.role}
              onClick={() => navigate(r.path)}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 bg-white transition ${r.color}`}
            >
              <span className="text-4xl">{r.icon}</span>
              <div className="text-left">
                <div className="font-semibold text-gray-800 text-lg">{r.title}</div>
                <div className="text-sm text-gray-500">{r.desc}</div>
              </div>
              <span className="ml-auto text-gray-400 text-xl">›</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
