import { useState, useEffect } from 'react'
import axios from 'axios'
import './RepositoryList.css'

export default function RepositoryList() {
  const [sourceRepos, setSourceRepos] = useState([])
  const [destRepos, setDestRepos] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    loadRepositories()
  }, [])

  const loadRepositories = async () => {
    setLoading(true)
    try {
      const [sourceRes, destRes] = await Promise.all([
        axios.get('/api/repos/source'),
        axios.get('/api/repos/dest')
      ])
      setSourceRepos(sourceRes.data.repos || [])
      setDestRepos(destRes.data.repos || [])
    } catch (error) {
      console.error('Erro ao carregar repositórios:', error)
    } finally {
      setLoading(false)
    }
  }

  const destNames = new Set(destRepos.map(r => r.name))
  const syncedRepos = sourceRepos.filter(r => destNames.has(r.name))
  const pendingRepos = sourceRepos.filter(r => !destNames.has(r.name))

  let displayRepos = sourceRepos
  if (filter === 'synced') displayRepos = syncedRepos
  if (filter === 'pending') displayRepos = pendingRepos

  const filteredRepos = displayRepos.filter(repo => 
    repo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (repo.description && repo.description.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  if (loading) {
    return (
      <div className="repo-list">
        <div className="loading">
          <div className="spinner"></div>
          <p>Carregando repositórios...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="repo-list">
      <div className="repo-header">
        <h2>Repositórios</h2>
        <button className="btn btn-primary btn-sm" onClick={loadRepositories}>
          🔄 Atualizar
        </button>
      </div>

      <div className="repo-filters">
        <div className="search-box">
          <input
            type="text"
            placeholder="Procurar repositórios..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-buttons">
          <button 
            className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : ''}`}
            onClick={() => setFilter('all')}
          >
            Todos ({sourceRepos.length})
          </button>
          <button 
            className={`btn btn-sm ${filter === 'synced' ? 'btn-success' : ''}`}
            onClick={() => setFilter('synced')}
          >
            ✓ Sincronizados ({syncedRepos.length})
          </button>
          <button 
            className={`btn btn-sm ${filter === 'pending' ? 'btn-danger' : ''}`}
            onClick={() => setFilter('pending')}
          >
            ⏳ Pendentes ({pendingRepos.length})
          </button>
        </div>
      </div>

      <div className="repo-table-container">
        {filteredRepos.length === 0 ? (
          <div className="empty-state">
            <p>Nenhum repositório encontrado</p>
          </div>
        ) : (
          <table className="repo-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Descrição</th>
                <th>Linguagem</th>
                <th>Stars</th>
                <th>Status</th>
                <th>Último Update</th>
              </tr>
            </thead>
            <tbody>
              {filteredRepos.map(repo => (
                <tr key={repo.id} className={destNames.has(repo.name) ? 'synced' : 'pending'}>
                  <td className="repo-name">
                    <a href={repo.url} target="_blank" rel="noopener noreferrer" title={repo.name}>
                      {repo.private && '🔒'} {repo.name}
                    </a>
                  </td>
                  <td className="repo-desc" title={repo.description}>
                    {repo.description ? repo.description.substring(0, 50) + '...' : '-'}
                  </td>
                  <td className="repo-lang">
                    {repo.language ? (
                      <span className="language-badge">{repo.language}</span>
                    ) : '-'}
                  </td>
                  <td className="repo-stars">⭐ {repo.stars}</td>
                  <td className="repo-status">
                    {destNames.has(repo.name) ? (
                      <span className="badge badge-success">✓ Sincronizado</span>
                    ) : (
                      <span className="badge badge-warning">⏳ Pendente</span>
                    )}
                  </td>
                  <td className="repo-updated">
                    {new Date(repo.updated_at).toLocaleDateString('pt-BR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
