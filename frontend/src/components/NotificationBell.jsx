import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

export default function NotificationBell() {
  const [count, setCount]   = useState(0)
  const [notifications, setNotifications] = useState([])
  const [open, setOpen]     = useState(false)
  const ref = useRef()

  useEffect(() => {
    fetchCount()
    const interval = setInterval(fetchCount, 30000) // poll every 30s
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  async function fetchCount() {
    try {
      const res = await api.get('/notifications/unread-count')
      setCount(res.data.count)
    } catch {}
  }

  async function toggleOpen() {
    if (!open) {
      try {
        const res = await api.get('/notifications/my')
        setNotifications(res.data.slice(0, 10))
      } catch {}
    }
    setOpen(o => !o)
  }

  async function markAllRead() {
    await api.patch('/notifications/read-all')
    setCount(0)
    setNotifications(ns => ns.map(n => ({ ...n, isRead: true })))
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={toggleOpen} className="relative p-1 hover:text-yellow-300">
        <span className="text-xl">🔔</span>
        {count > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-8 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <span className="font-semibold text-gray-700">Notifications</span>
            {count > 0 && (
              <button onClick={markAllRead} className="text-xs text-blue-600 hover:underline">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="text-center text-gray-400 py-6 text-sm">No notifications yet</p>
            ) : notifications.map(n => (
              <div key={n.id}
                className={`px-4 py-3 border-b last:border-0 text-sm ${!n.isRead ? 'bg-blue-50' : ''}`}>
                <p className="text-gray-700">{n.message}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(n.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
