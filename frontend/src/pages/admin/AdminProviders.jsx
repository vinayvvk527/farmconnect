import { useEffect, useState } from 'react'
import api from '../../api/axios'

const STATUS_COLORS = {
  PENDING:  'bg-yellow-100 text-yellow-700',
  APPROVED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
}

export default function AdminProviders() {
  const [providers, setProviders] = useState([])
  const [filter, setFilter]       = useState('ALL')
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    const params = filter !== 'ALL' ? `?status=${filter}` : ''
    api.get(`/admin/providers${params}`)
      .then(r => setProviders(r.data))
      .finally(() => setLoading(false))
  }, [filter])

  async function approve(id) {
    await api.patch(`/admin/providers/${id}/approve`)
    setProviders(ps => ps.map(p => p.id === id ? { ...p, status: 'APPROVED' } : p))
  }

  async function reject(id) {
    if (!confirm('Reject this provider?')) return
    await api.patch(`/admin/providers/${id}/reject`)
    setProviders(ps => ps.map(p => p.id === id ? { ...p, status: 'REJECTED' } : p))
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h2 className="text-xl font-bold text-blue-800 mb-4">Service Providers</h2>

      <div className="flex gap-2 mb-5">
        {['ALL','PENDING','APPROVED','REJECTED'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition ${
              filter === s ? 'bg-blue-700 text-white border-blue-700' : 'bg-white text-gray-600 border-gray-300'
            }`}>
            {s}
          </button>
        ))}
      </div>

      {loading ? <p className="text-gray-400 text-center py-10">Loading...</p> :
        providers.length === 0 ? <p className="text-gray-400 text-center py-10">No providers found.</p> :
        <div className="space-y-3">
          {providers.map(p => (
            <div key={p.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-semibold text-gray-800">{p.name}</div>
                  <div className="text-sm text-gray-500">📍 {p.village}, {p.district} · 📞 {p.phone}</div>
                  <div className="text-xs text-gray-400 mt-0.5">Services: {p.serviceTypes}</div>
                  {p.description && <div className="text-xs text-gray-400">{p.description}</div>}
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[p.status]}`}>
                  {p.status}
                </span>
              </div>
              {p.status === 'PENDING' && (
                <div className="flex gap-2 mt-3">
                  <button onClick={() => approve(p.id)}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm py-1.5 rounded-lg transition">
                    ✅ Approve
                  </button>
                  <button onClick={() => reject(p.id)}
                    className="flex-1 border border-red-400 text-red-500 text-sm py-1.5 rounded-lg hover:bg-red-50 transition">
                    ❌ Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      }
    </div>
  )
}
