import { useState } from 'react'
import Sidebar from './components/Sidebar/Sidebar'
import TopBar from './components/TopBar/TopBar'
import Dashboard from './pages/Dashboard/Dashboard'
import Calculator from './pages/Estimating/Calculator/Calculator'
import Substrates from './pages/ProductMaster/Substrates/Substrates'
import Cylinders from './pages/ProductMaster/Cylinders/Cylinders'
import './App.css'

export default function App() {
  const [theme, setTheme] = useState('light')
  const [activePage, setActivePage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    document.documentElement.setAttribute('data-theme', next)
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard />
      case 'calculator': return <Calculator />
      case 'substrates': return <Substrates />
      case 'cylinders': return <Cylinders />
      default: return (
        <div className="coming-soon">
          <div className="coming-soon-inner">
            <span className="coming-icon">🚧</span>
            <h2>Coming Soon</h2>
            <p>This section is under development.</p>
          </div>
        </div>
      )
    }
  }

  return (
    <div className={`app-shell ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isOpen={sidebarOpen}
      />
      <div className="main-area">
        <TopBar
          theme={theme}
          toggleTheme={toggleTheme}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          activePage={activePage}
        />
        <main className="page-content">
          {renderPage()}
        </main>
      </div>
    </div>
  )
}
