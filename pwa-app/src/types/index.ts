// 1. DMA Zone
export interface DMAZone {
  id: number
  dma_code: string
  dma_name: string
  branch_name?: string
  region_code?: string
  target_pressure: number
  total_inflow: number
  billed_consumption: number
  nrw_ratio: number
  customer_count: number
  status: 'NORMAL' | 'WARNING' | 'CRITICAL'
  created_at: string
  updated_at: string
}

// 2. Pipe Asset
export interface PipeAsset {
  id: number
  pipe_id: string
  dma_code: string
  pipe_material: string
  diameter_mm: number
  length_meter: number
  install_year: number
  pressure_rating_bar: number
  condition_rating: 'GOOD' | 'FAIR' | 'POOR' | 'CRITICAL'
  status: 'ACTIVE' | 'MAINTENANCE' | 'RETIRED'
}

// 3. Leakage Incident
export interface LeakageIncident {
  id: number
  ticket_id: string
  dma_code: string
  pipe_id?: string
  incident_type: 'Main Burst' | 'Sub-main Leak' | 'Joint Leak' | 'Valve Leak'
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
  location_description: string
  latitude: number
  longitude: number
  water_loss_estimate: number
  reported_at: string
  repaired_at?: string | null
  repair_status: 'REPORTED' | 'IN_PROGRESS' | 'REPAIRED' | 'RESOLVED' | 'CLOSED'
}

// 4. Water Demand Forecast
export interface DemandForecastItem {
  step_ahead: number
  forecast_timestamp: string
  hour: number
  predicted_demand: number
  lower_bound_80: number
  upper_bound_80: number
  ci_margin: number
  is_peak_period: boolean
  pump_operation_recommended: 'INCREASE' | 'STANDARD' | 'REDUCE'
}

export interface DemandForecastResponse {
  status: number
  message: string
  dma_code: string
  range: '24h' | '7d'
  summary: {
    total_estimated_volume_m3: number
    peak_demand_m3_h: number
    peak_hour: number
    confidence_interval: string
    tor_compliant: boolean
  }
  data: DemandForecastItem[]
}

// 5. Pump Health & PTTF
export interface PumpTelemetry {
  vibration_rms_mm_s: number
  bearing_temp_c: number
  motor_temp_c: number
  flow_rate_m3_h: number
  head_bar: number
  power_kw: number
  efficiency_percent: number
  operating_hours: number
  cavitation_index: number
}

export interface PumpHealthScore {
  id: number
  pump_id: string
  pump_name: string
  station_name: string
  dma_code: string
  health_score: number
  health_status: 'EXCELLENT' | 'GOOD' | 'WARNING' | 'CRITICAL'
  pttf_days: number
  pttf_hours: number
  failure_risk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  primary_stress_factor: string
  recommendation: string
  iso_10816_zone: string
  telemetry: PumpTelemetry
  evaluated_at: string
}

// 6. Minimum Night Flow (MNF)
export interface MNFAlert {
  alert_id: string
  dma_code: string
  dma_name: string
  status: 'BURST_ALARM' | 'CONFIRMED_LEAK' | 'SUSPECTED_LEAK' | 'NORMAL'
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
  alert_type: string
  deviation_percent: number
  estimated_leakage_m3_h: number
  pressure_drop_bar: number
  recommended_action: string
  created_at: string
}
