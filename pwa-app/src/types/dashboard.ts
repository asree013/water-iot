export interface LiveLogMessage {
  id: string
  timestamp: string
  responseTimeMs: number
  topic: string
  qos: number
  payload: string
  assetId: string
}

export interface SparklinePoint {
  time: string
  value: number
}

export interface PipelineMetrics {
  brokerStatus: 'online' | 'offline'
  brokerUrl: string
  protocol: string
  clientId: string
  publishedCount: number
  receivedCount: number
  dlqCount: number
  subscribedTopicsCount: number
  subscribedTopicFilter: string
  pipe01Pressure: number
  criticalAssetsCount: number
  dlqTotalRecords: number
  latestResponseMs: number
  avgResponseMs: number
  nextLoadSeconds: number
  allSystemsOperational: boolean
}
