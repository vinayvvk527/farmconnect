import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '../api/axios'

export default function OtpVerify() {
  const { state } = useLocation()
  const phone = state?.phone || ''
  const [otp, setOtp] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function handleVerify(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/auth/verify-otp', { phone, otp, name })
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('role', 'FARMER')
      localStorage.setItem('name', res.data.name || '')
      navigate('/home')
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid OTP. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">📱</div>
          <h2 className="text-xl font-bold text-green-800">Enter OTP</h2>
          <p className="text-gray-500 text-sm mt-1">Sent to +91 {phone}</p>
          <p className="text-xs text-amber-600 mt-1">In dev mode, check backend console logs</p>
        </div>
        <form onSubmit={handleVerify} className="space-y-4">
          <input type="text" maxLength={6} value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            placeholder="6-digit OTP" required
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-center text-xl tracking-widest focus:outline-none focus:ring-2 focus:ring-green-500" />
          <input type="text" value={name} onChange={(e) => setName(e.target.value)}
            placeholder="Your name (optional)"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" disabled={loading || otp.length !== 6}
            className="w-full bg-green-700 hover:bg-green-800 text-white font-semibold py-2 rounded-lg transition disabled:opacity-50">
            {loading ? 'Verifying...' : 'Verify & Login'}
          </button>
          <button type="button" onClick={() => navigate('/login')}
            className="w-full text-sm text-gray-500 hover:text-gray-700">← Change number</button>
        </form>
      </div>
    </div>
  )
}
