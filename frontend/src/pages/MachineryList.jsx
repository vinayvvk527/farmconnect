import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

const TYPES = ['ALL', 'TRACTOR', 'TILLER', 'HARVESTER']
const TYPE_ICONS = { TRACTOR: '🚜', TILLER: '⚙️', HARVESTER: '🌾', ALL: '🔍' }

export default function MachineryList() {
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const params = filter !== 'ALL' ? `?type=${filter}` : ''
    api.get(`/machinery${params}`)
      .then(r => setItems(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [filter])

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h2 className="text-xl font-bold text-green-800 mb-4">Available Machinery</h2>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {TYPES.map(t => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${
              filter === t
                ? 'bg-green-700 text-white border-green-700'
                : 'bg-white text-gray-600 border-gray-300 hover:border-green-500'
            }`}
          >
            {TYPE_ICONS[t]} {t}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-gray-400 text-center py-12">Loading...</p>
      ) : items.length === 0 ? (
        <p className="text-gray-400 text-center py-12">No machinery available right now.</p>
      ) : (
        <div className="space-y-4">
          {items.map(m => (
            <div key={m.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-medium bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                    {m.type}
                  </span>
                  <h3 className="font-semibold text-gray-800 mt-1">{m.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">{m.description}</p>
                  <p className="text-sm text-gray-400 mt-1">
                    📍 {m.provider?.village}, {m.provider?.district}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-green-700 font-bold text-lg">₹{m.pricePerDay}</div>
                  <div className="text-xs text-gray-400">per day</div>
                </div>
              </div>
              <Link
                to={`/machinery/${m.id}/book`}
                state={{ machinery: m }}
                className="mt-4 block text-center bg-green-700 hover:bg-green-800 text-white py-2 rounded-lg text-sm font-medium transition"
              >
                Book Now
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
