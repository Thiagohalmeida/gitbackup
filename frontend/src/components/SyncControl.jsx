import { useState } from 'react'
import axios from 'axios'
import './SyncControl.css'

export default function SyncControl({ onSync }) {
  const [syncing, setSyncing] = useState(false)
  const [repoName, setRepoName] = useState('')
  const [results, setResults] = useState(null)
  const [error, setError] = useState(null)

  const handleSyncAll = async () => {
    setSyncing(true)
    setError(null)
    setResults(null)

    try {
      const response = await axios.post('/api/sync/all')
      setResults(response.data)
      onSync?.()
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao sincronizar')
    } finally {
      setSyncing(false)
    }
  }

  const handleSyncSingle = async () => {
    if (!repoName.trim()) {
      setError('Por favor, insira o nome, owner/repo ou URL do repositório')
      return
    }

    setSyncing(true)
    setError(null)
    setResults(null)

    try {
      const response = await axios.post('/api/sync/single', { repoName })
      setResults(response.data)
      setRepoName('')
      onSync?.()
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao sincronizar')
    } finally {
      setSyncing(false)
    }
  }

  return (
    <div className="sync-control">
      <div className="sync-modes">
        <div className="mode-card">
          <h3>Sincronizar Todos</h3>
          <p>Sincronize todos os repositórios da conta de origem para o destino em uma única operação.</p>
          <button
            className="btn btn-success"
            onClick={handleSyncAll}
            disabled={syncing}
          >
            {syncing ? <><span className="spinner"></span> Sincronizando...</> : 'Sincronizar Tudo'}
          </button>
        </div>

        <div className="mode-card">
          <h3>Sincronizar Específico</h3>
          <p>Informe o nome, owner/repo ou a URL do GitHub para sincronizar um repositório específico.</p>
          <div className="input-group">
            <input
              type="text"
              placeholder="Ex.: ofertas, thiago-control/ofertas ou https://github.com/thiago-control/ofertas"
              value={repoName}
              onChange={(e) => setRepoName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSyncSingle()}
              disabled={syncing}
              className="input-field"
            />
            <button
              className="btn btn-primary"
              onClick={handleSyncSingle}
              disabled={syncing || !repoName.trim()}
            >
              {syncing ? <><span className="spinner"></span> Sincronizando...</> : 'Sincronizar'}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          <p>{error}</p>
        </div>
      )}

      {results && (
        <div className="results-section">
          <div className={`alert ${results.success || results.synced_count > 0 ? 'alert-success' : 'alert-danger'}`}>
            <p>{results.message || String(results.success)}</p>
          </div>

          {results.synced_count !== undefined && (
            <div className="sync-summary">
              <div className="summary-item">
                <span className="summary-label">Sincronizados:</span>
                <span className="summary-value success">{results.synced_count}</span>
              </div>
              {results.created_count !== undefined && (
                <div className="summary-item">
                  <span className="summary-label">Criados:</span>
                  <span className="summary-value success">{results.created_count}</span>
                </div>
              )}
              {results.updated_count !== undefined && (
                <div className="summary-item">
                  <span className="summary-label">Atualizados:</span>
                  <span className="summary-value success">{results.updated_count}</span>
                </div>
              )}
              {results.failed_count > 0 && (
                <div className="summary-item">
                  <span className="summary-label">Falhas:</span>
                  <span className="summary-value danger">{results.failed_count}</span>
                </div>
              )}
            </div>
          )}

          {results.repos && results.repos.length > 0 && (
            <div className="results-table">
              <h4>Detalhes da Sincronização</h4>
              <table>
                <thead>
                  <tr>
                    <th>Repositório</th>
                    <th>Status</th>
                    <th>Ação</th>
                    <th>URL</th>
                  </tr>
                </thead>
                <tbody>
                  {results.repos.map((repo, idx) => (
                    <tr key={idx} className={repo.status}>
                      <td className="repo-col">{repo.name}</td>
                      <td className="status-col">
                        <span className={`badge badge-${repo.status === 'success' ? 'success' : 'danger'}`}>
                          {repo.status === 'success' ? 'Sucesso' : 'Erro'}
                        </span>
                      </td>
                      <td>{repo.action || '-'}</td>
                      <td className="url-col">
                        {repo.url ? (
                          <a href={repo.url} target="_blank" rel="noopener noreferrer" title={repo.url}>
                            Ver no GitHub
                          </a>
                        ) : (
                          <span className="error-text">{repo.error}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <button className="btn btn-primary" onClick={() => setResults(null)}>
            OK
          </button>
        </div>
      )}

      <div className="info-box">
        <h3>Informações Importantes</h3>
        <ul>
          <li>A sincronização cria repositórios espelho completos com todo o histórico.</li>
          <li>Repositórios privados são criados como privados no destino.</li>
          <li>Todos os branches e tags são sincronizados.</li>
          <li>Você pode sincronizar novamente para atualizar repositórios já existentes.</li>
          <li>A origem permanece intacta e funcionando normalmente.</li>
        </ul>
      </div>
    </div>
  )
}
