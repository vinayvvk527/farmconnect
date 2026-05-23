import { useState } from 'react'
import { useNavigate, useLocation, useParams } from 'react-router-dom'
import api from '../api/axios'

export default function MachineryBook() {
  const { id } = useParams()
  const { state } = useLocation()
  const machinery = state?.machinery
  const navigate = useNavigate()

  const [date, setDate] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleBook(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/bookings/machinery', {
        machineryId: id,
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

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      <button onClick={() => navigate(-1)} className="text-sm text-gray-500 mb-4 hover:text-gray-700">
        ← Back
      </button>

      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm mb-6">
        <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">{machinery?.type}</span>
        <h2 className="text-lg font-bold text-gray-800 mt-1">{machinery?.name}</h2>
        <p className="text-sm text-gray-500">{machinery?.description}</p>
        <p className="text-green-700 font-bold text-xl mt-2">₹{machinery?.pricePerDay} <span className="text-sm font-normal text-gray-400">/ day</span></p>
      </div>

      <form onSubmit={handleBook} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Select Date</label>
          <input
            type="date"
            min={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any specific requirements..."
            rows={3}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="bg-green-50 rounded-lg p-3 text-sm text-gray-700">
          <strong>Total: ₹{machinery?.pricePerDay}</strong> for 1 day
        </div>

        <button
          type="submit"
          disabled={loading || !date}
          className="w-full bg-green-700 hover:bg-green-800 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50"
        >
          {loading ? 'Confirming...' : 'Confirm Booking'}
        </button>
      </form>
    </div>
  )
}
