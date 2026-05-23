import { Link } from 'react-router-dom'

const services = [
  {
    title: 'Machinery',
    desc: 'Book tractors, tillers & harvesters',
    icon: '🚜',
    link: '/machinery',
    color: 'bg-amber-50 border-amber-200 hover:bg-amber-100',
  },
  {
    title: 'Spraying',
    desc: 'Hire sprayers for your crops',
    icon: '💧',
    link: '/spraying',
    color: 'bg-blue-50 border-blue-200 hover:bg-blue-100',
  },
  {
    title: 'My Bookings',
    desc: 'Track your active & past bookings',
    icon: '📋',
    link: '/bookings',
    color: 'bg-green-50 border-green-200 hover:bg-green-100',
  },
]

export default function Dashboard() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-green-800 mb-1">Welcome to FarmConnect</h1>
      <p className="text-gray-500 mb-8">What do you need today?</p>

      <div className="grid grid-cols-1 gap-4">
        {services.map((s) => (
          <Link
            key={s.title}
            to={s.link}
            className={`flex items-center gap-4 p-5 rounded-xl border-2 transition ${s.color}`}
          >
            <span className="text-4xl">{s.icon}</span>
            <div>
              <div className="font-semibold text-gray-800 text-lg">{s.title}</div>
              <div className="text-gray-500 text-sm">{s.desc}</div>
            </div>
            <span className="ml-auto text-gray-400 text-xl">›</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
