import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

// Auth
import RoleSelect       from './pages/RoleSelect'
import Login            from './pages/Login'
import OtpVerify        from './pages/OtpVerify'
import ProviderRegister from './pages/ProviderRegister'
import ProviderLogin    from './pages/ProviderLogin'
import ProviderOtpVerify from './pages/ProviderOtpVerify'
import AdminLogin       from './pages/AdminLogin'

// Farmer
import Dashboard        from './pages/Dashboard'
import MachineryList    from './pages/MachineryList'
import MachineryBook    from './pages/MachineryBook'
import SprayingList     from './pages/SprayingList'
import SprayingBook     from './pages/SprayingBook'
import MyBookings       from './pages/MyBookings'
import BookingDetail    from './pages/BookingDetail'
import AddReview        from './pages/AddReview'
import PaymentPage      from './pages/PaymentPage'

// Provider
import ProviderDashboard from './pages/provider/ProviderDashboard'
import ProviderServices  from './pages/provider/ProviderServices'
import ProviderAddMachinery from './pages/provider/ProviderAddMachinery'
import ProviderAddSpraying  from './pages/provider/ProviderAddSpraying'
import ProviderBookings  from './pages/provider/ProviderBookings'

// Admin
import AdminDashboard   from './pages/admin/AdminDashboard'
import AdminProviders   from './pages/admin/AdminProviders'
import AdminBookings    from './pages/admin/AdminBookings'
import AdminUsers       from './pages/admin/AdminUsers'

import Navbar           from './components/Navbar'
import ProviderNavbar   from './components/ProviderNavbar'
import AdminNavbar      from './components/AdminNavbar'

function getRole() { return localStorage.getItem('role') }
function getToken() { return localStorage.getItem('token') }

function FarmerRoute({ children }) {
  if (!getToken()) return <Navigate to="/" />
  if (getRole() !== 'FARMER') return <Navigate to="/" />
  return <>{children}</>
}
function ProviderRoute({ children }) {
  if (!getToken()) return <Navigate to="/" />
  if (getRole() !== 'PROVIDER') return <Navigate to="/" />
  return <>{children}</>
}
function AdminRoute({ children }) {
  if (!getToken()) return <Navigate to="/" />
  if (getRole() !== 'ADMIN') return <Navigate to="/" />
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ── Entry point ── */}
        <Route path="/" element={<RoleSelect />} />

        {/* ── Farmer auth ── */}
        <Route path="/login"       element={<Login />} />
        <Route path="/verify-otp"  element={<OtpVerify />} />

        {/* ── Provider auth ── */}
        <Route path="/provider/register"   element={<ProviderRegister />} />
        <Route path="/provider/login"      element={<ProviderLogin />} />
        <Route path="/provider/verify-otp" element={<ProviderOtpVerify />} />

        {/* ── Admin auth ── */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* ── Farmer pages ── */}
        <Route path="/home"     element={<FarmerRoute><Navbar /><Dashboard /></FarmerRoute>} />
        <Route path="/machinery" element={<FarmerRoute><Navbar /><MachineryList /></FarmerRoute>} />
        <Route path="/machinery/:id/book" element={<FarmerRoute><Navbar /><MachineryBook /></FarmerRoute>} />
        <Route path="/spraying"  element={<FarmerRoute><Navbar /><SprayingList /></FarmerRoute>} />
        <Route path="/spraying/:id/book"  element={<FarmerRoute><Navbar /><SprayingBook /></FarmerRoute>} />
        <Route path="/bookings"  element={<FarmerRoute><Navbar /><MyBookings /></FarmerRoute>} />
        <Route path="/bookings/:id" element={<FarmerRoute><Navbar /><BookingDetail /></FarmerRoute>} />
        <Route path="/bookings/:id/pay"   element={<FarmerRoute><Navbar /><PaymentPage /></FarmerRoute>} />
        <Route path="/bookings/:id/review" element={<FarmerRoute><Navbar /><AddReview /></FarmerRoute>} />

        {/* ── Provider pages ── */}
        <Route path="/provider/dashboard" element={<ProviderRoute><ProviderNavbar /><ProviderDashboard /></ProviderRoute>} />
        <Route path="/provider/services"  element={<ProviderRoute><ProviderNavbar /><ProviderServices /></ProviderRoute>} />
        <Route path="/provider/add-machinery" element={<ProviderRoute><ProviderNavbar /><ProviderAddMachinery /></ProviderRoute>} />
        <Route path="/provider/add-spraying"  element={<ProviderRoute><ProviderNavbar /><ProviderAddSpraying /></ProviderRoute>} />
        <Route path="/provider/bookings" element={<ProviderRoute><ProviderNavbar /><ProviderBookings /></ProviderRoute>} />

        {/* ── Admin pages ── */}
        <Route path="/admin/dashboard" element={<AdminRoute><AdminNavbar /><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/providers" element={<AdminRoute><AdminNavbar /><AdminProviders /></AdminRoute>} />
        <Route path="/admin/bookings"  element={<AdminRoute><AdminNavbar /><AdminBookings /></AdminRoute>} />
        <Route path="/admin/users"     element={<AdminRoute><AdminNavbar /><AdminUsers /></AdminRoute>} />
      </Routes>
    </BrowserRouter>
  )
}
