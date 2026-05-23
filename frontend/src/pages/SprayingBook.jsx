import { useState } from 'react'
import { useNavigate, useLocation, useParams } from 'react-router-dom'
import api from '../api/axios'

const CROPS = ['Rice', 'Cotton', 'Sugarcane', 'Maize', 'Groundnut', 'Other']

export default function SprayingBook() {
  const { id } = useParams()
  const { state } = useLocation()
  const service = state?.service
  const navigate = useNavigate()

  const [cropType, setCropType] = useState('')
  const [area, setArea] = useState('')
  const [date, setDate] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const total = area && service?.pricePerAcre ? (parseFloat(area) * service.pricePerAcre).toFixed(0) : 0
  const today = new Date().toISOString().split('T')[0]

  async function handleBook(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/bookings/spraying', {
        sprayingServiceId: id,
        cropType,
        areaInAcres: parseFloat(area),
        scheduledDate: date,
        farmerNotes: notes,
      })
      navigate(`/bookings/${res.data.id}`)
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      <button onClick={() => navigate(-1)} className="text-sm text-gray-500 mb-4 hover:text-gray-700">
        ← Back
      </button>

      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm mb-6">
        <h2 className="text-lg font-bold text-gray-800">{service?.name}</h2>
        <p className="text-sm text-gray-500">{service?.description}</p>
        <p className="text-blue-600 font-bold text-xl mt-2">
          ₹{service?.pricePerAcre} <span className="text-sm font-normal text-gray-400">/ acre</span>
        </p>
      </div>

      <form onSubmit={handleBook} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Crop Type</label>
          <select
            value={cropType}
            onChange={(e) => setCropType(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select your crop</option>
            {CROPS.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Area (in acres)</label>
          <input
            type="number"
            step="0.5"
            min="0.5"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder="e.g. 2.5"
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Scheduled Date</label>
          <input
            type="date"
            min={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any specific instructions..."
            rows={2}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        {total > 0 && (
          <div className="bg-blue-50 rounded-lg p-3 text-sm text-gray-700">
            <strong>Estimated Total: ₹{total}</strong>
            <span className="text-gray-400"> ({area} acres × ₹{service?.pricePerAcre})</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !cropType || !area || !date}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50"
        >
          {loading ? 'Confirming...' : 'Confirm Booking'}
        </button>
      </form>
    </div>
  )
}
