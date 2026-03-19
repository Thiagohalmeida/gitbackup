import { useEffect, useState } from 'react'
import axios from 'axios'
import './Status.css'

export default function Status() {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStatus()
    const interval = setInterval(loadStatus, 30000)
    return () => clearInterval(interval)
  }, [])

  const loadStatus = async () => {
    try {
      const response = await axios.get('/api/status')
      setStatus(response.data.status)
    } catch (error) {
      console.error('Erro ao carregar status:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading || !status) return null

  return (
    <div className="status">
      <div className="status-indicator">
        <span className="indicator-dot"></span>
        <span>Sistema Online</span>
      </div>
    </div>
  )
}
