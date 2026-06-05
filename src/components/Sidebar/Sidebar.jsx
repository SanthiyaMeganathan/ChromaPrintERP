
import { useState } from 'react'
import './Sidebar.css'

const NAV = [
  {
    label: 'Dashboard', key: 'dashboard',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
        <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
      </svg>
    )
  },
  {
    label: 'Estimating', key: 'estimating',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 7H6a2 2 0 00-2 2v9a2 2 0 002 2h9a2 2 0 002-2v-3"/>
        <path d="M18 2l4 4-10 10H8v-4L18 2z"/>
      </svg>
    ),
    children: [
      { label: 'Calculator', key: 'calculator' },
      { label: 'Compare Cylinders', key: 'compare-cylinders' },
      { label: 'Calculation History', key: 'calc-history' },
    ]
  },
  {
    label: 'Quotations', key: 'quotations',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
        <polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
      </svg>
    ),
    children: [
      { label: 'New Quote', key: 'new-quote' },
      { label: 'Quote History', key: 'quote-history' },
      { label: 'Compare Quotes', key: 'compare-quotes' },
      { label: 'PDF Builder', key: 'pdf-builder' },
    ]
  },
  {
    label: 'Customers', key: 'customers',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
      </svg>
    ),
    children: [
      { label: 'Customer List', key: 'customer-list' },
      { label: 'Customer Analytics', key: 'customer-analytics' },
    ]
  },
  {
    label: 'Product Master', key: 'product-master',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
      </svg>
    ),
    children: [
      { label: 'Substrates', key: 'substrates' },
      { label: 'Add-ons', key: 'addons' },
      { label: 'Cylinders', key: 'cylinders' },
    ]
  },
  {
    label: 'Reports', key: 'reports',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6" y1="20" x2="6" y2="14"/>
      </svg>
    ),
    children: [
      { label: 'Quote Analytics', key: 'quote-analytics' },
      { label: 'Activity Logs', key: 'activity-logs' },
      { label: 'Revenue Analytics', key: 'revenue-analytics' },
    ]
  },
  {
    label: 'Administration', key: 'administration',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/>
        <path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M4.93 19.07l1.41-1.41M19.07 19.07l-1.41-1.41M12 2v2M12 20v2M2 12h2M20 12h2"/>
      </svg>
    ),
    children: [
      { label: 'Users', key: 'users' },
      { label: 'Roles & Permissions', key: 'roles' },
      { label: 'Exchange Rate', key: 'exchange-rate' },
      { label: 'Settings', key: 'settings' },
    ]
  },
]

export default function Sidebar({ activePage, setActivePage, isOpen }) {
  const [openGroups, setOpenGroups] = useState(['estimating', 'product-master'])

  const toggleGroup = (key) => {
    setOpenGroups(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    )
  }

  const isGroupOpen = (key) => openGroups.includes(key)
  const isChildActive = (item) => item.children?.some(c => c.key === activePage)

  return (
    <aside className={`sidebar ${isOpen ? 'sidebar--open' : 'sidebar--closed'}`}>
      <div className="sidebar-logo">
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="13" stroke="#1ABCAB" strokeWidth="2.5"/>
          <ellipse cx="16" cy="16" rx="5.5" ry="13" stroke="#1ABCAB" strokeWidth="1.8"/>
          <line x1="3" y1="16" x2="29" y2="16" stroke="#1ABCAB" strokeWidth="1.5"/>
        </svg>
        {isOpen && (
          <div className="sidebar-logo-text">
            <span className="logo-main">Chroma</span>
            <span className="logo-sub">Print ERP</span>
          </div>
        )}
      </div>

      <nav className="sidebar-nav">
        {NAV.map(item => (
          <div key={item.key} className="nav-group">
            <button
              className={`nav-item ${activePage === item.key || isChildActive(item) ? 'nav-item--active' : ''}`}
              onClick={() => item.children ? toggleGroup(item.key) : setActivePage(item.key)}
            >
              <span className="nav-icon">{item.icon}</span>
              {isOpen && <span className="nav-label">{item.label}</span>}
              {isOpen && item.children && (
                <span className={`nav-arrow ${isGroupOpen(item.key) ? 'nav-arrow--open' : ''}`}>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="2 4 6 8 10 4"/>
                  </svg>
                </span>
              )}
            </button>

            {isOpen && item.children && isGroupOpen(item.key) && (
              <div className="nav-children">
                {item.children.map(child => (
                  <button
                    key={child.key}
                    className={`nav-child ${activePage === child.key ? 'nav-child--active' : ''}`}
                    onClick={() => setActivePage(child.key)}
                  >
                    <span className="child-dot" />
                    {child.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        {isOpen && <span className="sidebar-version">v1.0.0</span>}
      </div>
    </aside>
  )
}