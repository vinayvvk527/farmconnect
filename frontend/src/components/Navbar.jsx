import { Link, useNavigate } from 'react-router-dom'
import NotificationBell from './NotificationBell'

export default function Navbar() {
  const navigate = useNavigate()
  function logout() {
    localStorage.clear()
    navigate('/')
  }
  return (
    <nav className="bg-green-700 text-white px-6 py-3 flex items-center justify-between shadow">
      <Link to="/home" className="text-xl font-bold tracking-wide">🌾 FarmConnect</Link>
      <div className="flex items-center gap-5 text-sm font-medium">
        <Link to="/machinery"  className="hover:text-green-200">Machinery</Link>
        <Link to="/spraying"   className="hover:text-green-200">Spraying</Link>
        <Link to="/bookings"   className="hover:text-green-200">My Bookings</Link>
        <NotificationBell />
        <button onClick={logout} className="hover:text-red-300">Logout</button>
      </div>
    </nav>
  )
}
