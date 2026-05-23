import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '../api/axios'

export default function ProviderOtpVerify() {
  const { state } = useLocation()
  const phone = state?.phone || ''
  const isRegistration = state?.isRegistration || false
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function handleVerify(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/auth/provider/verify-otp', { phone, otp })
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('role', 'PROVIDER')
      localStorage.setItem('name', res.data.name)
      navigate('/provider/dashboard')
    } catch (err) {
      const msg = err.response?.data?.error || 'Invalid OTP'
      const status = err.response?.data?.status
      if (status === 'PENDING') {
        setError('⏳ ' + msg)
      } else {
        setError(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-amber-50">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">📱</div>
          <h2 className="text-xl font-bold text-amber-800">Verify OTP</h2>
          <p className="text-gray-500 text-sm">Sent to +91 {phone}</p>
          {isRegistration && (
            <p className="text-xs text-amber-600 mt-2 bg-amber-50 rounded p-2">
              After verification, your account will be reviewed by admin before you can login.
            </p>
          )}
          <p className="text-xs text-gray-400 mt-1">In dev mode, check backend logs</p>
        </div>
        <form onSubmit={handleVerify} className="space-y-4">
          <input type="text" maxLength={6} value={otp}
            onChange={e => setOtp(e.target.value.replace(/\D/g,''))}
            placeholder="6-digit OTP" required
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-center text-xl tracking-widest focus:outline-none focus:ring-2 focus:ring-amber-400" />
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <button type="submit" disabled={loading || otp.length !== 6}
            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2 rounded-lg transition disabled:opacity-50">
            {loading ? 'Verifying...' : 'Verify & Login'}
          </button>
          <button type="button" onClick={() => navigate('/provider/login')}
            className="w-full text-sm text-gray-400 hover:text-gray-600">← Change number</button>
        </form>
      </div>
    </div>
  )
}
