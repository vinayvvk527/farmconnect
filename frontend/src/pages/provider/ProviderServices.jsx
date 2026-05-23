import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'

export default function ProviderServices() {
  const [machinery, setMachinery] = useState([])
  const [spraying,  setSpraying]  = useState([])
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/provider/machinery'),
      api.get('/provider/spraying'),
    ]).then(([m, s]) => {
      setMachinery(m.data)
      setSpraying(s.data)
    }).catch(console.error)
     .finally(() => setLoading(false))
  }, [])

  async function removeMachinery(id) {
    if (!confirm('Remove this machinery?')) return
    await api.delete(`/provider/machinery/${id}`)
    setMachinery(m => m.filter(x => x.id !== id))
  }

  async function removeSpraying(id) {
    if (!confirm('Remove this service?')) return
    await api.delete(`/provider/spraying/${id}`)
    setSpraying(s => s.filter(x => x.id !== id))
  }

  if (loading) return <p className="text-center py-12 text-gray-400">Loading...</p>

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-bold text-amber-800">My Services</h2>
        <div className="flex gap-2">
          <Link to="/provider/add-machinery"
            className="bg-amber-500 hover:bg-amber-600 text-white text-sm px-3 py-1.5 rounded-lg transition">
            + Machinery
          </Link>
          <Link to="/provider/add-spraying"
            className="bg-blue-500 hover:bg-blue-600 text-white text-sm px-3 py-1.5 rounded-lg transition">
            + Spraying
          </Link>
        </div>
      </div>

      {/* Machinery */}
      <h3 className="font-semibold text-gray-600 mb-2">🚜 Machinery ({machinery.length})</h3>
      {machinery.length === 0
        ? <p className="text-gray-400 text-sm mb-4">No machinery added yet.</p>
        : <div className="space-y-2 mb-5">
            {machinery.map(m => (
              <div key={m.id} className="bg-white rounded-lg border p-3 flex justify-between items-center">
                <div>
                  <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">{m.type}</span>
                  <span className="font-medium text-gray-800 ml-2">{m.name}</span>
                  <span className="text-sm text-gray-500 ml-2">₹{m.pricePerDay}/day</span>
                </div>
                <button onClick={() => removeMachinery(m.id)} className="text-red-400 hover:text-red-600 text-sm">Remove</button>
              </div>
            ))}
          </div>
      }

      {/* Spraying */}
      <h3 className="font-semibold text-gray-600 mb-2">💧 Spraying Services ({spraying.length})</h3>
      {spraying.length === 0
        ? <p className="text-gray-400 text-sm">No spraying services added yet.</p>
        : <div className="space-y-2">
            {spraying.map(s => (
              <div key={s.id} className="bg-white rounded-lg border p-3 flex justify-between items-center">
                <div>
                  <span className="font-medium text-gray-800">{s.name}</span>
                  <span className="text-sm text-gray-500 ml-2">₹{s.pricePerAcre}/acre</span>
                  <span className="text-xs text-blue-500 ml-2">{s.supportedCrops}</span>
                </div>
                <button onClick={() => removeSpraying(s.id)} className="text-red-400 hover:text-red-600 text-sm">Remove</button>
              </div>
            ))}
          </div>
      }
    </div>
  )
}
