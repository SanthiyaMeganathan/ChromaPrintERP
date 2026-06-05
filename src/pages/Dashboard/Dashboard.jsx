import './Dashboard.css'

const STATS = [
  { label: 'Total Customers', value: '128', sub: '+4 this month', color: 'teal' },
  { label: 'Active Quotes', value: '34', sub: '12 pending review', color: 'blue' },
  { label: 'Revenue (INR)', value: '₹18.4L', sub: 'This month', color: 'green' },
  { label: 'Cylinders in Use', value: '11', sub: 'Across all jobs', color: 'amber' },
]

export default function Dashboard() {
  return (
    <div className="dashboard">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-sub">Welcome back — here's what's happening at Chroma Print.</p>
      </div>

      <div className="stats-grid">
        {STATS.map(s => (
          <div key={s.label} className={`stat-card stat-card--${s.color}`}>
            <span className="stat-label">{s.label}</span>
            <span className="stat-value">{s.value}</span>
            <span className="stat-sub">{s.sub}</span>
          </div>
        ))}
      </div>

      <div className="dash-notice">
        <div className="notice-icon">💡</div>
        <div>
          <strong>Get started:</strong> Head to <strong>Estimating → Calculator</strong> to calculate cylinder costs,
          or set up your substrates and cylinders under <strong>Product Master</strong> first.
        </div>
      </div>
    </div>
  )
}
