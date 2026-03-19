import { useState, useEffect } from 'react'
import axios from 'axios'
import './Dashboard.css'

export default function Dashboard({ status, onSync }) {
  const [loading, setLoading] = useState(false)

  if (!status) {
    return (
      <div className="dashboard">
        <div className="loading">
          <div className="spinner"></div>
          <p>Carregando status...</p>
        </div>
      </div>
    )
  }

  const syncPercentage = parseFloat(status.sync_percentage)
  const isFullySynced = status.repos_pending === 0

  return (
    <div className="dashboard">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <h3>Perfil de Origem</h3>
            <span className="stat-icon">📁</span>
          </div>
          <div className="stat-value">{status.source_repos_total}</div>
          <p className="stat-label">{status.source_username}</p>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <h3>Perfil de Destino</h3>
            <span className="stat-icon">📤</span>
          </div>
          <div className="stat-value">{status.dest_repos_total}</div>
          <p className="stat-label">{status.dest_username}</p>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <h3>Sincronizados</h3>
            <span className="stat-icon">✅</span>
          </div>
          <div className="stat-value">{status.repos_synced}</div>
          <p className="stat-label">repositories</p>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <h3>Pendentes</h3>
            <span className="stat-icon">⏳</span>
          </div>
          <div className="stat-value">{status.repos_pending}</div>
          <p className="stat-label">para sincronizar</p>
        </div>
      </div>

      <div className="progress-section">
        <h2>Progresso de Sincronização</h2>
        <div className="progress-bar-container">
          <div className="progress-bar">
            <div 
              className={`progress-fill ${isFullySynced ? 'complete' : ''}`}
              style={{ width: `${syncPercentage}%` }}
            ></div>
          </div>
          <div className="progress-text">
            <span className="percentage">{syncPercentage}%</span>
            <span className="details">
              {syncPercentage === 100 
                ? '✨ Tudo sincronizado!' 
                : `${status.repos_pending} repositórios aguardando sincronização`}
            </span>
          </div>
        </div>
      </div>

      {status.repos_pending > 0 && (
        <div className="alert alert-info">
          <p>🔔 Você tem <strong>{status.repos_pending}</strong> repositório(s) que precisa sincronizar.</p>
          <p>Acesse a aba "Sincronizar" para iniciar o processo.</p>
        </div>
      )}

      {isFullySynced && (
        <div className="alert alert-success">
          <p>✨ Parabéns! Todos os seus repositórios estão sincronizados!</p>
          <p>Seu backup está seguro em ambos os perfis. Continue atualizando normalmente na origem.</p>
        </div>
      )}

      <div className="info-section">
        <h2>ℹ️ Como Funciona</h2>
        <div className="info-cards">
          <div className="info-card">
            <h3>1️⃣ Leitura</h3>
            <p>O sistema lê todos os repositórios do perfil de origem.</p>
          </div>
          <div className="info-card">
            <h3>2️⃣ Criação</h3>
            <p>Cria repositórios espelhos no perfil de destino automaticamente.</p>
          </div>
          <div className="info-card">
            <h3>3️⃣ Clone Completo</h3>
            <p>Faz clone espelho de todo o histórico e branches.</p>
          </div>
          <div className="info-card">
            <h3>4️⃣ Push</h3>
            <p>Envia todos os dados para o repositório de destino.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
