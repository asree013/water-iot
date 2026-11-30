import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const api = {
  // DMA Zones
  getDMAZones: () => apiClient.get('/dma-zone'),
  getDMAZoneById: (id: number) => apiClient.get(`/dma-zone/${id}`),

  // Pipe Assets
  getPipeAssets: () => apiClient.get('/pipe-asset'),
  getPipeAssetById: (id: number) => apiClient.get(`/pipe-asset/${id}`),

  // Leakage Incidents
  getLeakageIncidents: () => apiClient.get('/leakage-incident'),
  getLeakageIncidentById: (id: number) => apiClient.get(`/leakage-incident/${id}`),

  // Demand Forecast (24h / 7d)
  getDemandForecast: (dmaCode: string, range: '24h' | '7d' = '24h') =>
    apiClient.get(`/forecast/demand/${dmaCode}`, { params: { range } }),
  getForecastMetrics: (dmaCode?: string) =>
    apiClient.get('/forecast/metrics', { params: { dma_code: dmaCode } }),

  // Pump Health & PTTF
  getPumpFleetHealth: () => apiClient.get('/pump/health'),
  getPumpHealthById: (pumpId: string) => apiClient.get(`/pump/health/${pumpId}`),
  getPumpFleetSummary: () => apiClient.get('/pump/summary'),

  // MNF Anomaly Detection
  getMNFAlerts: () => apiClient.get('/mnf/alerts'),
  getZoneMNF: (dmaCode: string) => apiClient.get(`/mnf/zone/${dmaCode}`),
  getMNFSummary: () => apiClient.get('/mnf/summary'),

  // RAG AI Copilot (Tier 4 LangChain + OpenAI)
  queryRAG: (question: string, top_k?: number) =>
    apiClient.post<{
      status: number
      message: string
      question: string
      answer: string
      sources: Array<{ title: string; category: string; source: string; snippet: string }>
      model: string
      docs_retrieved: number
    }>('/rag/query', { question, top_k }),
  getRAGStatus: () => apiClient.get('/rag/status'),
  reloadRAG: () => apiClient.post('/rag/reload'),
}
