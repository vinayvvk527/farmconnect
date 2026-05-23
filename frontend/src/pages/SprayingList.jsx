import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

const CROPS = ['All', 'Rice', 'Cotton', 'Sugarcane', 'Maize', 'Groundnut']

export default function SprayingList() {
  const [items, setItems] = useState([])
  const [crop, setCrop] = useState('All')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const params = crop !== 'All' ? `?crop=${crop.toLowerCase()}` : ''
    api.get(`/spraying${params}`)
      .then(r => setItems(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [crop])

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h2 className="text-xl font-bold text-green-800 mb-4">Spraying Services</h2>

      {/* Crop filter */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {CROPS.map(c => (
          <button
            key={c}
            onClick={() => setCrop(c)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition ${
              crop === c
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-gray-400 text-center py-12">Loading...</p>
      ) : items.length === 0 ? (
        <p className="text-gray-400 text-center py-12">No spraying services available.</p>
      ) : (
        <div className="space-y-4">
          {items.map(s => (
            <div key={s.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-800">{s.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">{s.description}</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {s.supportedCrops?.split(',').map(c => (
                      <span key={c} className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{c}</span>
                    ))}
                  </div>
                  <p className="text-sm text-gray-400 mt-1">
                    📍 {s.provider?.village}, {s.provider?.district}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-blue-600 font-bold text-lg">₹{s.pricePerAcre}</div>
                  <div className="text-xs text-gray-400">per acre</div>
                </div>
              </div>
              <Link
                to={`/spraying/${s.id}/book`}
                state={{ service: s }}
                className="mt-4 block text-center bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium transition"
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
