import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

const SERVICE_TYPES = [
  { value: 'MACHINERY', label: '🚜 Machinery (Tractor, Tiller, Harvester)' },
  { value: 'SPRAYING',  label: '💧 Spraying Services' },
]

export default function ProviderRegister() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    phone: '', name: '', village: '', district: '',
    serviceTypes: [], description: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function update(field, value) {
    setForm(f => ({ ...f, [field]: value }))
  }

  function toggleService(val) {
    setForm(f => ({
      ...f,
      serviceTypes: f.serviceTypes.includes(val)
        ? f.serviceTypes.filter(s => s !== val)
        : [...f.serviceTypes, val]
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.serviceTypes.length === 0) { setError('Select at least one service type'); return }
    setLoading(true)
    try {
      await api.post('/auth/provider/register', {
        ...form,
        serviceTypes: form.serviceTypes.join(',')
      })
      navigate('/provider/verify-otp', { state: { phone: form.phone, isRegistration: true } })
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-amber-50 flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🚜</div>
          <h1 className="text-xl font-bold text-amber-800">Register as Service Provider</h1>
          <p className="text-gray-500 text-sm mt-1">Your account will be activated after admin approval</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
              <input required value={form.name} onChange={e => update('name', e.target.value)}
                placeholder="Ramu Reddy" className="input" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Phone *</label>
              <input required maxLength={10} value={form.phone}
                onChange={e => update('phone', e.target.value.replace(/\D/g, ''))}
                placeholder="9876543210" className="input" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Village</label>
              <input value={form.village} onChange={e => update('village', e.target.value)}
                placeholder="Nandyal" className="input" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">District</label>
              <input value={form.district} onChange={e => update('district', e.target.value)}
                placeholder="Kurnool" className="input" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Services You Offer *</label>
            {SERVICE_TYPES.map(s => (
              <label key={s.value} className="flex items-center gap-2 mb-2 cursor-pointer">
                <input type="checkbox" checked={form.serviceTypes.includes(s.value)}
                  onChange={() => toggleService(s.value)} className="w-4 h-4 accent-amber-500" />
                <span className="text-sm">{s.label}</span>
              </label>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
            <textarea value={form.description} onChange={e => update('description', e.target.value)}
              rows={2} placeholder="Tell farmers about your experience and equipment..."
              className="input resize-none" />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button type="submit" disabled={loading}
            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-50">
            {loading ? 'Submitting...' : 'Register & Verify Phone'}
          </button>

          <p className="text-center text-sm text-gray-500">
            Already registered?{' '}
            <button type="button" onClick={() => navigate('/provider/login')}
              className="text-amber-600 hover:underline font-medium">Login</button>
          </p>
        </form>
      </div>
    </div>
  )
}
