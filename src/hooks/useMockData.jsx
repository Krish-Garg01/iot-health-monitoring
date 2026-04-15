import { useState, useEffect } from 'react'

const generateMockData = () => {
  const baseHR = 72 + Math.random() * 20
  const movement = Math.random() * 12
  const isActive = movement > 4
  
  const heart_rate = isActive 
    ? Math.min(160, baseHR + Math.random() * 60)
    : baseHR + (Math.random() - 0.5) * 10

  const xgb_context_status = isActive 
    ? (heart_rate > 140 ? 'Normal_Active' : 'Normal_Active')
    : (heart_rate > 100 ? 'Critical_Anomaly' : 'Normal_Rest')

  const body_temp = 36.8 + Math.random() * 1.5
  const room_temp = 22 + Math.random() * 8

  let fuzzy_fever_status = 'NORMAL'
  if (body_temp > 38.5) {
    fuzzy_fever_status = room_temp > 28 
      ? 'WARNING: Environmental Heat' 
      : 'CRITICAL: Clinical Fever'
  } else if (body_temp > 37.5 && room_temp > 26) {
    fuzzy_fever_status = 'WARNING: Environmental Heat'
  }

  const final_system_alert = xgb_context_status === 'Critical_Anomaly' && body_temp > 38
    ? 'CRITICAL MEDICAL ALERT'
    : fuzzy_fever_status.includes('CRITICAL')
      ? 'CRITICAL MEDICAL ALERT'
      : fuzzy_fever_status.includes('WARNING')
        ? 'WARNING'
        : 'NORMAL'

  return {
    patient: 'Simulated Patient',
    xgb_context_status,
    fuzzy_fever_status,
    final_system_alert,
    raw_data: {
      heart_rate: parseFloat(heart_rate.toFixed(1)),
      spo2: 95 + Math.random() * 5,
      body_temp: parseFloat(body_temp.toFixed(1)),
      room_temp: parseFloat(room_temp.toFixed(1)),
      movement_score: parseFloat(movement.toFixed(2))
    },
    timestamp: new Date().toISOString()
  }
}

export const useMockData = (pollingInterval = 1000) => {
  const [data, setData] = useState(generateMockData())
  const [history, setHistory] = useState(Array(60).fill(null).map(() => ({
    at: Date.now() - Math.random() * 60000,
    hr: 72 + Math.random() * 20,
    movement: Math.random() * 10
  })))

  useEffect(() => {
    if (!pollingInterval) return;
    
    const interval = setInterval(() => {
      const newData = generateMockData()
      setData(newData)
      
      setHistory(prev => {
        const updated = [...prev.slice(1), {
          at: Date.now(),
          hr: newData.raw_data.heart_rate,
          movement: newData.raw_data.movement_score
        }]
        return updated
      })
    }, pollingInterval)

    return () => clearInterval(interval)
  }, [pollingInterval])

  return { data, history }
}
