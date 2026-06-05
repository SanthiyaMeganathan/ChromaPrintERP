import './TopBar.css'

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  calculator: 'Estimating / Calculator',
  'compare-cylinders': 'Estimating / Compare Cylinders',
  'calc-history': 'Estimating / Calculation History',
  substrates: 'Product Master / Substrates',
  cylinders: 'Product Master / Cylinders',
  addons: 'Product Master / Add-ons',
  'customer-list': 'Customers / Customer List',
  'new-quote': 'Quotations / New Quote',
  users: 'Administration / Users',
  settings: 'Administration / Settings',
  'exchange-rate': 'Administration / Exchange Rate',
}

export default function TopBar({ theme, toggleTheme, sidebarOpen, setSidebarOpen, activePage }) {
  const title = PAGE_TITLES[activePage] || activePage

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="topbar-toggle" onClick={() => setSidebarOpen(o => !o)} aria-label="Toggle sidebar">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
        <div className="topbar-breadcrumb">
          {title.split(' / ').map((part, i, arr) => (
            <span key={i}>
              <span className={i === arr.length - 1 ? 'bc-active' : 'bc-parent'}>{part}</span>
              {i < arr.length - 1 && <span className="bc-sep"> / </span>}
            </span>
          ))}
        </div>
      </div>

      <div className="topbar-right">
        <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle dark mode">
          <div className={`toggle-track ${theme === 'dark' ? 'toggle-track--on' : ''}`}>
            <div className="toggle-thumb">
              {theme === 'dark' ? (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
                </svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="5"/>
                  <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                  <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                </svg>
              )}
            </div>
          </div>
          <span className="theme-label">{theme === 'dark' ? 'Dark' : 'Light'}</span>
        </button>

        <div className="topbar-avatar">CP</div>
      </div>
    </header>
  )
}
