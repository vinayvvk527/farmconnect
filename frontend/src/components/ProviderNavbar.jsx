import { Link, useNavigate } from 'react-router-dom'
import NotificationBell from './NotificationBell'

export default function ProviderNavbar() {
  const navigate = useNavigate()
  const name = localStorage.getItem('name') || 'Provider'
  function logout() { localStorage.clear(); navigate('/') }
  return (
    <nav className="bg-amber-600 text-white px-6 py-3 flex items-center justify-between shadow">
      <Link to="/provider/dashboard" className="text-xl font-bold">🚜 FarmConnect</Link>
      <div className="flex items-center gap-5 text-sm font-medium">
        <Link to="/provider/services"  className="hover:text-amber-200">My Services</Link>
        <Link to="/provider/bookings"  className="hover:text-amber-200">Bookings</Link>
        <NotificationBell />
        <span className="text-amber-200 text-xs hidden md:block">{name}</span>
        <button onClick={logout} className="hover:text-red-300">Logout</button>
      </div>
    </nav>
  )
}
