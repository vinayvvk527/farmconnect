import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'

const CROP_OPTIONS = ['rice','cotton','sugarcane','maize','groundnut','chilli','tomato','wheat']

export default function ProviderAddSpraying() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', pricePerAcre: '', description: '', crops: [] })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function update(k, v) { setForm(f => ({ ...f, [k]: v })) }
  function toggleCrop(c) {
    setForm(f => ({
      ...f, crops: f.crops.includes(c) ? f.crops.filter(x => x !== c) : [...f.crops, c]
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.crops.length === 0) { setError('Select at least one supported crop'); return }
    setLoading(true)
    try {
      await api.post('/provider/spraying', {
        name: form.name,
        pricePerAcre: parseFloat(form.pricePerAcre),
        description: form.description,
        supportedCrops: form.crops.join(','),
      })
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
      <h2 className="text-xl font-bold text-blue-700 mb-5">Add Spraying Service</h2>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-5 space-y-4 shadow-sm">
        <div>
          <label className="label">Service Name *</label>
          <input required value={form.name} onChange={e => update('name', e.target.value)}
            placeholder="e.g. Drone Spraying Service" className="input" />
        </div>
        <div>
          <label className="label">Price Per Acre (₹) *</label>
          <input required type="number" min="1" value={form.pricePerAcre}
            onChange={e => update('pricePerAcre', e.target.value)}
            placeholder="300" className="input" />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea rows={2} value={form.description} onChange={e => update('description', e.target.value)}
            placeholder="Coverage rate, equipment used..." className="input resize-none" />
        </div>
        <div>
          <label className="label">Supported Crops *</label>
          <div className="flex flex-wrap gap-2 mt-1">
            {CROP_OPTIONS.map(c => (
              <button type="button" key={c} onClick={() => toggleCrop(c)}
                className={`px-3 py-1 rounded-full text-sm border transition ${
                  form.crops.includes(c) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300'
                }`}>
                {c}
              </button>
            ))}
          </div>
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button type="submit" disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg disabled:opacity-50">
          {loading ? 'Saving...' : 'Add Spraying Service'}
        </button>
      </form>
    </div>
  )
}
