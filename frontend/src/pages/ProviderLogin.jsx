import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

export default function ProviderLogin() {
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function handleSend(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/auth/provider/send-otp', { phone })
      navigate('/provider/verify-otp', { state: { phone } })
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-amber-50">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">🚜</div>
          <h1 className="text-xl font-bold text-amber-800">Provider Login</h1>
          <p className="text-gray-500 text-sm">Enter your registered mobile number</p>
        </div>
        <form onSubmit={handleSend} className="space-y-4">
          <div className="flex">
            <span className="inline-flex items-center px-3 border border-r-0 border-gray-300 rounded-l-lg bg-gray-100 text-gray-600 text-sm">+91</span>
            <input type="tel" maxLength={10} value={phone}
              onChange={e => setPhone(e.target.value.replace(/\D/g,''))}
              placeholder="9876543210" required
              className="flex-1 border border-gray-300 rounded-r-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" disabled={loading || phone.length !== 10}
            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2 rounded-lg transition disabled:opacity-50">
            {loading ? 'Sending OTP...' : 'Send OTP'}
          </button>
          <p className="text-center text-sm text-gray-500">
            New provider?{' '}
            <button type="button" onClick={() => navigate('/provider/register')}
              className="text-amber-600 hover:underline font-medium">Register here</button>
          </p>
          <button type="button" onClick={() => navigate('/')}
            className="w-full text-sm text-gray-400 hover:text-gray-600">← Back to home</button>
        </form>
      </div>
    </div>
  )
}
