import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'

export default function ProviderAddMachinery() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', type: 'TRACTOR', description: '', pricePerDay: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function update(k, v) { setForm(f => ({ ...f, [k]: v })) }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/provider/machinery', { ...form, pricePerDay: parseFloat(form.pricePerDay) })
      navigate('/provider/services')
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      <button onClick={() => navigate(-1)} className="text-sm text-gray-500 mb-4">← Back</button>
      <h2 className="text-xl font-bold text-amber-800 mb-5">Add Machinery</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-5 space-y-4 shadow-sm">
        <div>
          <label className="label">Machinery Type *</label>
          <select value={form.type} onChange={e => update('type', e.target.value)} className="input">
            <option value="TRACTOR">🚜 Tractor</option>
            <option value="TILLER">⚙️ Tiller / Rotavator</option>
            <option value="HARVESTER">🌾 Harvester</option>
          </select>
        </div>
        <div>
          <label className="label">Name / Model *</label>
          <input required value={form.name} onChange={e => update('name', e.target.value)}
            placeholder="e.g. Mahindra 575 DI Tractor" className="input" />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea rows={2} value={form.description} onChange={e => update('description', e.target.value)}
            placeholder="HP, capacity, what it's good for..." className="input resize-none" />
        </div>
        <div>
          <label className="label">Price Per Day (₹) *</label>
          <input required type="number" min="1" value={form.pricePerDay}
            onChange={e => update('pricePerDay', e.target.value)}
            placeholder="1500" className="input" />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button type="submit" disabled={loading}
          className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2.5 rounded-lg disabled:opacity-50">
          {loading ? 'Saving...' : 'Add Machinery'}
        </button>
      </form>
    </div>
  )
}
