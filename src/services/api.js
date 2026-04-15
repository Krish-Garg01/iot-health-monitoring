const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 5000,
  retryAttempts: 3,
  retryDelay: 1000
}

class HealthAPIClient {
  constructor(config = API_CONFIG) {
    this.baseURL = config.baseURL
    this.timeout = config.timeout
    this.retryAttempts = config.retryAttempts
    this.retryDelay = config.retryDelay
  }

  async request(endpoint, options = {}) {
    let lastError

    for (let attempt = 0; attempt < this.retryAttempts; attempt++) {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), this.timeout)

        const response = await fetch(`${this.baseURL}${endpoint}`, {
          ...options,
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            ...options.headers
          }
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }

        return await response.json()
      } catch (error) {
        lastError = error
        
        if (attempt < this.retryAttempts - 1) {
          await this.delay(this.retryDelay * (attempt + 1))
        }
      }
    }

    throw lastError || new Error('Request failed')
  }

  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  getTelemetry() {
    return this.request('/api/telemetry', { method: 'GET' })
  }

  sendTelemetry(payload) {
    return this.request('/api/telemetry', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
  }

  getPatientHistory(patientId, limit = 100) {
    return this.request(`/api/patients/${patientId}/history?limit=${limit}`, {
      method: 'GET'
    })
  }

  getAlerts(severity = 'all') {
    return this.request(`/api/alerts?severity=${severity}`, {
      method: 'GET'
    })
  }

  acknowledgeAlert(alertId) {
    return this.request(`/api/alerts/${alertId}/acknowledge`, {
      method: 'POST'
    })
  }

  getSystemStatus() {
    return this.request('/api/status', { method: 'GET' })
  }
}

export const apiClient = new HealthAPIClient()
