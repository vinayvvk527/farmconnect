import { Link, useNavigate } from 'react-router-dom'

export default function AdminNavbar() {
  const navigate = useNavigate()
  const name = localStorage.getItem('name') || 'Admin'
  function logout() { localStorage.clear(); navigate('/') }
  return (
    <nav className="bg-blue-800 text-white px-6 py-3 flex items-center justify-between shadow">
      <Link to="/admin/dashboard" className="text-xl font-bold">🛡️ FarmConnect Admin</Link>
      <div className="flex items-center gap-5 text-sm font-medium">
        <Link to="/admin/providers" className="hover:text-blue-200">Providers</Link>
        <Link to="/admin/bookings"  className="hover:text-blue-200">Bookings</Link>
        <Link to="/admin/users"     className="hover:text-blue-200">Users</Link>
        <span className="text-blue-300 text-xs hidden md:block">{name}</span>
        <button onClick={logout} className="hover:text-red-300">Logout</button>
      </div>
    </nav>
  )
}
