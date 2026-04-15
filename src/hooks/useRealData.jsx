import { useState, useEffect } from 'react'

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000'

export const useRealData = (pollingInterval = 1000) => {
  const [data, setData] = useState(null)
  const [history, setHistory] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/telemetry`)
        if (!response.ok) throw new Error('Failed to fetch data')
        const newData = await response.json()
        
        setData(newData)
        setLoading(false)
        
        setHistory(prev => {
          const updated = [...prev.slice(1), {
            at: Date.now(),
            hr: newData.raw_data.heart_rate,
            movement: newData.raw_data.movement_score
          }]
          return updated.slice(-60)
        })
      } catch (err) {
        setError(err.message)
        setLoading(false)
      }
    }

    fetchData()
    const interval = setInterval(fetchData, pollingInterval)
    return () => clearInterval(interval)
  }, [pollingInterval])

  return { data, history, error, loading }
}

export const useWebSocketData = (wsUrl = 'ws://localhost:8000/ws/telemetry') => {
  const [data, setData] = useState(null)
  const [history, setHistory] = useState([])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const ws = new WebSocket(wsUrl)

    ws.onopen = () => setConnected(true)
    
    ws.onmessage = (event) => {
      try {
        const newData = JSON.parse(event.data)
        setData(newData)
        
        setHistory(prev => {
          const updated = [...prev.slice(1), {
            at: Date.now(),
            hr: newData.raw_data.heart_rate,
            movement: newData.raw_data.movement_score
          }]
          return updated.slice(-60)
        })
      } catch (err) {
        console.error('WebSocket parse error:', err)
      }
    }

    ws.onclose = () => setConnected(false)
    ws.onerror = () => setConnected(false)

    return () => ws.close()
  }, [wsUrl])

  return { data, history, connected }
}
