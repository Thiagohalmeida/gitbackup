import { useState, useEffect } from 'react'
import './App.css'
import Dashboard from './components/Dashboard'
import RepositoryList from './components/RepositoryList'
import SyncControl from './components/SyncControl'
import Status from './components/Status'
import axios from 'axios'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(null)

  useEffect(() => {
    loadStatus()
    const interval = setInterval(loadStatus, 10000)
    return () => clearInterval(interval)
  }, [])

  const loadStatus = async () => {
    try {
      const response = await axios.get('/api/status')
      setStatus(response.data.status)
    } catch (error) {
      console.error('Erro ao carregar status:', error)
    }
  }

  const handleSync = async () => {
    setLoading(true)
    try {
      await loadStatus()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="container">
          <div className="header-content">
            <div>
              <h1>🔄 GitHub Sync Mirror</h1>
              <p>Sincronize seus repositórios entre contas do GitHub</p>
            </div>
            {status && (
              <div className="header-status">
                <span className="status-badge">
                  ✓ {status.repos_synced}/{status.source_repos_total} sincronizados
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="container">
        <nav className="tabs">
          <button 
            className={`tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={`tab ${activeTab === 'repos' ? 'active' : ''}`}
            onClick={() => setActiveTab('repos')}
          >
            Repositórios
          </button>
          <button 
            className={`tab ${activeTab === 'sync' ? 'active' : ''}`}
            onClick={() => setActiveTab('sync')}
          >
            Sincronizar
          </button>
        </nav>

        <div className="content">
          {activeTab === 'dashboard' && <Dashboard status={status} onSync={handleSync} />}
          {activeTab === 'repos' && <RepositoryList />}
          {activeTab === 'sync' && <SyncControl onSync={handleSync} loading={loading} />}
        </div>
      </div>

      <footer className="footer">
        <p>GitHub Sync Mirror © 2024 - Backup seguro e automatizado</p>
      </footer>
    </div>
  )
}

export default App
