import React, { useState, useEffect, useMemo } from 'react'
import { api } from '@/services/api'
import { PumpHealthScore } from '@/types'
import {
  Cpu,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Activity,
  Flame,
  Gauge,
  Waves,
  RefreshCw,
  Search,
  Wrench,
  ShieldAlert
} from 'lucide-react'

export const PredictiveMaintenancePage: React.FC = () => {
  const [pumps, setPumps] = useState<PumpHealthScore[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL')
  const [selectedStation, setSelectedStation] = useState<string>('ALL')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [selectedPumpId, setSelectedPumpId] = useState<string | null>(null)

  // Load Pump Fleet Health from real Go API Database
  const fetchPumpHealth = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await api.getPumpFleetHealth()
      if (res.data?.data) {
        setPumps(res.data.data)
      } else if (Array.isArray(res.data)) {
        setPumps(res.data)
      }
    } catch (err) {
      console.error('[PredictiveMaintenancePage] Failed to fetch pump health:', err)
      setError('ไม่สามารถเชื่อมต่อฐานข้อมูลผลประเมินสุขภาพปั๊มได้')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchPumpHealth()
  }, [])

  // Fleet Summary Metrics
  const summary = useMemo(() => {
    const total = pumps.length
    if (total === 0) {
      return {
        total: 0,
        avgHealth: 0,
        criticalCount: 0,
        warningCount: 0,
        healthyCount: 0,
        urgentPump: null as PumpHealthScore | null
      }
    }

    const sumHealth = pumps.reduce((acc, p) => acc + p.health_score, 0)
    const avg = parseFloat((sumHealth / total).toFixed(1))
    const critical = pumps.filter(p => p.health_status === 'CRITICAL' || p.failure_risk === 'CRITICAL')
    const warning = pumps.filter(p => p.health_status === 'WARNING' || p.failure_risk === 'MEDIUM')
    const healthy = pumps.filter(p => p.health_status === 'GOOD' || p.health_status === 'EXCELLENT')

    return {
      total,
      avgHealth: avg,
      criticalCount: critical.length,
      warningCount: warning.length,
      healthyCount: healthy.length,
      urgentPump: critical.length > 0 ? critical[0] : null
    }
  }, [pumps])

  // Filtered pumps list
  const filteredPumps = useMemo(() => {
    return pumps.filter(p => {
      // Status filter
      if (selectedStatus !== 'ALL') {
        if (selectedStatus === 'CRITICAL' && p.health_status !== 'CRITICAL') return false
        if (selectedStatus === 'WARNING' && p.health_status !== 'WARNING') return false
        if (selectedStatus === 'HEALTHY' && p.health_status !== 'GOOD' && p.health_status !== 'EXCELLENT') return false
      }

      // Station / Province filter
      if (selectedStation !== 'ALL') {
        if (!p.station_name.includes(selectedStation) && !p.dma_code.includes(selectedStation)) {
          return false
        }
      }

      // Search keyword
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const matchId = p.pump_id.toLowerCase().includes(q)
        const matchName = p.pump_name.toLowerCase().includes(q)
        const matchStation = p.station_name.toLowerCase().includes(q)
        const matchStress = p.primary_stress_factor.toLowerCase().includes(q)
        if (!matchId && !matchName && !matchStation && !matchStress) return false
      }

      return true
    })
  }, [pumps, selectedStatus, selectedStation, searchQuery])

  // Selected pump detail
  const activePump = useMemo(() => {
    if (!selectedPumpId) return filteredPumps[0] || null
    return pumps.find(p => p.pump_id === selectedPumpId) || filteredPumps[0] || null
  }, [selectedPumpId, filteredPumps, pumps])

  return (
    <div className="space-y-5">
      {/* 1. Header & Actions Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-purple-500/20">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-800">
                ระบบบำรุงรักษาเชิงพยากรณ์อัจฉริยะ (AI Predictive Maintenance)
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                TOR Tier 3 ML
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              ประเมินดัชนีสุขภาพเครื่องสูบน้ำ (Health Score), ทำนายเวลาที่เหลือก่อนชำรุด (PTTF), และวิเคราะห์การสั่นสะเทือนตามมาตรฐาน ISO 10816-3
            </p>
          </div>
        </div>

        {/* Refresh & Sync Button */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={fetchPumpHealth}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition shadow-xs disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-purple-600' : ''}`} />
            <span>{isLoading ? 'กำลังประมวลผล...' : 'รีเฟรชผลประเมิน'}</span>
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-700 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchPumpHealth} className="underline font-bold hover:text-rose-900">
            ลองใหม่อีกครั้ง
          </button>
        </div>
      )}

      {/* 2. Urgent Action Required Banner (if any pump in CRITICAL state) */}
      {summary.urgentPump && (
        <div className="bg-gradient-to-r from-rose-500/15 via-rose-500/10 to-transparent border-l-4 border-rose-500 rounded-2xl p-4 bg-white shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-md animate-pulse">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-rose-700 uppercase tracking-wider">
                    🚨 แจ้งเตือนวิกฤต: เครื่องสูบน้ำต้องเข้าซ่อมทันที (Urgent Action Required)
                  </span>
                  <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-mono font-bold">
                    {summary.urgentPump.pump_id}
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-800 mt-0.5">
                  {summary.urgentPump.pump_name} · {summary.urgentPump.station_name}
                </p>
                <p className="text-xs text-rose-800 mt-1">
                  <strong>การวินิจฉัย AI:</strong> {summary.urgentPump.recommendation}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0 bg-white/80 p-3 rounded-xl border border-rose-200">
              <span className="text-[10px] text-slate-400 block font-semibold">เวลาคาดการณ์ก่อนชำรุด (PTTF)</span>
              <span className="text-xl font-black font-mono text-rose-600">
                เหลือ {summary.urgentPump.pttf_days} วัน ({summary.urgentPump.pttf_hours} ชม.)
              </span>
              <span className="text-[10px] text-rose-500 block font-bold">
                ISO 10816: {summary.urgentPump.iso_10816_zone}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 3. Top Fleet Overview KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {/* KPI 1: Total Fleet Pumps */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold">เครื่องสูบน้ำทั้งหมด</span>
            <Gauge className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black font-mono text-slate-800">{summary.total}</span>
            <span className="text-xs text-slate-500">เครื่อง (4 จว.)</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">
            ครอบคลุมสถานีหลัก กปภ.
          </span>
        </div>

        {/* KPI 2: Avg Health Score */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold">สุขภาพเฉลี่ยทั้งระบบ</span>
            <Activity className="w-4 h-4 text-purple-600" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black font-mono text-purple-700">{summary.avgHealth}%</span>
            <span className="text-xs text-slate-500">Health Index</span>
          </div>
          {/* Progress bar */}
          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full"
              style={{ width: `${summary.avgHealth}%` }}
            />
          </div>
        </div>

        {/* KPI 3: Healthy Pumps */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold">สภาพปกติ (Healthy)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black font-mono text-emerald-600">{summary.healthyCount}</span>
            <span className="text-xs text-slate-500">เครื่อง</span>
          </div>
          <span className="text-[10px] text-emerald-700 font-bold mt-1 block">
            ทำงานในเกณฑ์ ISO Zone A
          </span>
        </div>

        {/* KPI 4: Warning Pumps */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold">เฝ้าระวัง (Warning)</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black font-mono text-amber-600">{summary.warningCount}</span>
            <span className="text-xs text-slate-500">เครื่อง</span>
          </div>
          <span className="text-[10px] text-amber-700 font-bold mt-1 block">
            เกิด Cavitation / Bearing อุ่น
          </span>
        </div>

        {/* KPI 5: Critical Pumps */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold">วิกฤต (Critical)</span>
            <ShieldAlert className="w-4 h-4 text-rose-600" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black font-mono text-rose-600">{summary.criticalCount}</span>
            <span className="text-xs text-slate-500">เครื่อง</span>
          </div>
          <span className="text-[10px] text-rose-700 font-bold mt-1 block">
            PTTF &lt; 24 ชม. (Zone D)
          </span>
        </div>
      </div>

      {/* 4. Filter Toolbar & Search */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {/* Status Filters */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          <span className="text-slate-400 mr-1 text-[11px]">สถานะ:</span>
          <button
            onClick={() => setSelectedStatus('ALL')}
            className={`px-3 py-1.5 rounded-xl transition ${
              selectedStatus === 'ALL'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            ทั้งหมด ({pumps.length})
          </button>
          <button
            onClick={() => setSelectedStatus('CRITICAL')}
            className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1 ${
              selectedStatus === 'CRITICAL'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
            }`}
          >
            <span>วิกฤต</span>
            <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px] font-mono">
              {summary.criticalCount}
            </span>
          </button>
          <button
            onClick={() => setSelectedStatus('WARNING')}
            className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1 ${
              selectedStatus === 'WARNING'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
            }`}
          >
            <span>เฝ้าระวัง</span>
            <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px] font-mono">
              {summary.warningCount}
            </span>
          </button>
          <button
            onClick={() => setSelectedStatus('HEALTHY')}
            className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1 ${
              selectedStatus === 'HEALTHY'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <span>สมบูรณ์</span>
            <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px] font-mono">
              {summary.healthyCount}
            </span>
          </button>
        </div>

        {/* Station / Province Selector & Search Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Station selector */}
          <select
            value={selectedStation}
            onChange={e => setSelectedStation(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="ALL">ทุกจังหวัด / ทุกสถานี</option>
            <option value="สงขลา">จ.สงขลา (หัวเขาแดง / คอหงส์)</option>
            <option value="เพชรบุรี">จ.เพชรบุรี (บ้านลาด / เขาวัง)</option>
            <option value="กาญจนบุรี">จ.กาญจนบุรี (แควใหญ่ / ท่าม่วง)</option>
            <option value="กทม">กรุงเทพมหานคร (ดินแดง / สุทธิสาร)</option>
          </select>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="ค้นหารหัสปั๊ม, สถานี..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500 w-44"
            />
          </div>
        </div>
      </div>

      {/* 5. Main 2-Column Section: Pumps Grid vs Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column (7 cols): List of Pump Cards */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span className="font-semibold">
              รายการเครื่องสูบน้ำ ({filteredPumps.length} เครื่อง)
            </span>
            <span className="text-[11px]">คลิกที่การ์ดเพื่อดูผลวิเคราะห์เชิงลึก</span>
          </div>

          {filteredPumps.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400">
              ไม่พบเครื่องสูบน้ำที่ตรงกับเงื่อนไขการค้นหา
            </div>
          ) : (
            filteredPumps.map(pump => {
              const isSelected = activePump?.pump_id === pump.pump_id
              const isCritical = pump.health_status === 'CRITICAL'
              const isWarning = pump.health_status === 'WARNING'
              const isExcellent = pump.health_status === 'EXCELLENT'

              const statusBadgeColor = isCritical
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : isWarning
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : isExcellent
                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'

              return (
                <div
                  key={pump.pump_id}
                  onClick={() => setSelectedPumpId(pump.pump_id)}
                  className={`bg-white rounded-2xl border p-4 cursor-pointer transition-all duration-150 relative overflow-hidden ${
                    isSelected
                      ? 'border-purple-500 shadow-md ring-2 ring-purple-100'
                      : 'border-slate-200 hover:border-slate-300 hover:shadow-xs'
                  }`}
                >
                  {/* Left accent border */}
                  <div
                    className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                      isCritical ? 'bg-rose-500' : isWarning ? 'bg-amber-400' : 'bg-emerald-500'
                    }`}
                  />

                  <div className="flex items-start justify-between gap-3 pl-2">
                    {/* Pump Details */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                          {pump.pump_id}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusBadgeColor}`}>
                          ● {pump.health_status}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {pump.dma_code}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-800 mt-1 leading-snug">
                        {pump.pump_name}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">{pump.station_name}</p>

                      {/* Diagnostic Stress Factor */}
                      <div className="flex items-center gap-1.5 mt-2 text-[11px] text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                        <Wrench className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="font-semibold text-slate-700">ปัจจัยความเสี่ยง:</span>
                        <span className={isCritical ? 'text-rose-600 font-bold' : isWarning ? 'text-amber-700 font-semibold' : 'text-slate-600'}>
                          {pump.primary_stress_factor}
                        </span>
                      </div>
                    </div>

                    {/* Right side: Score & PTTF */}
                    <div className="text-right shrink-0 flex flex-col items-end">
                      <div className="flex items-baseline gap-1">
                        <span
                          className={`text-2xl font-black font-mono ${
                            isCritical ? 'text-rose-600' : isWarning ? 'text-amber-600' : 'text-emerald-600'
                          }`}
                        >
                          {pump.health_score.toFixed(1)}
                        </span>
                        <span className="text-xs font-semibold text-slate-400">%</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium">Health Score</span>

                      <div className="mt-2 bg-slate-100 px-2 py-1 rounded-md text-right">
                        <span className="text-[9px] text-slate-400 block font-semibold leading-none">PTTF คาดการณ์</span>
                        <span className={`text-xs font-mono font-bold ${isCritical ? 'text-rose-600' : 'text-slate-800'}`}>
                          {pump.pttf_days} วัน ({pump.pttf_hours} ชม.)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Right Column (5 cols): In-depth AI Diagnostic Drawer */}
        <div className="lg:col-span-5">
          {activePump ? (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4 sticky top-4">
              <div className="border-b border-slate-100 pb-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                    {activePump.pump_id}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">
                    วิเคราะห์ ณ: {new Date(activePump.evaluated_at).toLocaleTimeString('th-TH')} น.
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-800 mt-2 leading-tight">
                  {activePump.pump_name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{activePump.station_name}</p>
              </div>

              {/* Health Score & Countdown Card */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-4 shadow-md space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 block">ดัชนีสุขภาพโดยรวม</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-3xl font-black font-mono text-purple-300">
                        {activePump.health_score.toFixed(1)}
                      </span>
                      <span className="text-sm font-semibold text-slate-400">/ 100%</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">ระดับความเสี่ยง (Risk)</span>
                    <span
                      className={`text-sm font-black px-2.5 py-1 rounded-lg inline-block mt-1 ${
                        activePump.failure_risk === 'CRITICAL'
                          ? 'bg-rose-500 text-white'
                          : activePump.failure_risk === 'MEDIUM'
                          ? 'bg-amber-400 text-slate-900'
                          : 'bg-emerald-500 text-white'
                      }`}
                    >
                      {activePump.failure_risk}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-700 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Clock className="w-4 h-4 text-purple-400" />
                    <span>เวลาทำงานคงเหลือ (PTTF):</span>
                  </div>
                  <span className="font-mono font-bold text-amber-300 text-sm">
                    {activePump.pttf_days} วัน ({activePump.pttf_hours} ชม.)
                  </span>
                </div>
              </div>

              {/* Multi-sensor SCADA Telemetry Breakdown */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 mb-2.5 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-blue-600" />
                  <span>ค่าตรวจวัดเซนเซอร์ Multi-sensor Telemetry</span>
                </h4>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  {/* Vibration RMS (ISO 10816) */}
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>การสั่นสะเทือน (Vibration)</span>
                      <span className="font-bold text-purple-600">{activePump.iso_10816_zone}</span>
                    </div>
                    <div className="text-base font-bold font-mono text-slate-800 mt-0.5">
                      {activePump.telemetry.vibration_rms_mm_s.toFixed(2)}{' '}
                      <span className="text-[10px] font-normal text-slate-500">mm/s</span>
                    </div>
                    <span className="text-[9px] text-slate-400">เกณฑ์ ISO: Zone A &lt; 2.3</span>
                  </div>

                  {/* Bearing Temp */}
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>อุณหภูมิตลับลูกปืน</span>
                      <Flame className="w-3.5 h-3.5 text-amber-500" />
                    </div>
                    <div className="text-base font-bold font-mono text-slate-800 mt-0.5">
                      {activePump.telemetry.bearing_temp_c.toFixed(1)}{' '}
                      <span className="text-[10px] font-normal text-slate-500">°C</span>
                    </div>
                    <span className="text-[9px] text-slate-400">พิกัดปลอดภัย &lt; 70°C</span>
                  </div>

                  {/* Motor Temp */}
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
                    <div className="text-[11px] text-slate-500">อุณหภูมิมอเตอร์</div>
                    <div className="text-base font-bold font-mono text-slate-800 mt-0.5">
                      {activePump.telemetry.motor_temp_c.toFixed(1)}{' '}
                      <span className="text-[10px] font-normal text-slate-500">°C</span>
                    </div>
                    <span className="text-[9px] text-slate-400">ฉนวนมอเตอร์ Class F</span>
                  </div>

                  {/* Cavitation Index */}
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>ดัชนีโพรงไอ (Cavitation)</span>
                      <Waves className="w-3.5 h-3.5 text-sky-500" />
                    </div>
                    <div className="text-base font-bold font-mono text-slate-800 mt-0.5">
                      {activePump.telemetry.cavitation_index.toFixed(2)}
                    </div>
                    <span className="text-[9px] text-slate-400">เกณฑ์ปลอดภัย &lt; 0.80</span>
                  </div>

                  {/* Flow Rate */}
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
                    <div className="text-[11px] text-slate-500">อัตราการสูบจ่าย (Flow)</div>
                    <div className="text-base font-bold font-mono text-slate-800 mt-0.5">
                      {activePump.telemetry.flow_rate_m3_h.toFixed(1)}{' '}
                      <span className="text-[10px] font-normal text-slate-500">m³/h</span>
                    </div>
                  </div>

                  {/* Pump Efficiency */}
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
                    <div className="text-[11px] text-slate-500">ประสิทธิภาพพลังงาน</div>
                    <div className="text-base font-bold font-mono text-slate-800 mt-0.5">
                      {activePump.telemetry.efficiency_percent.toFixed(1)}{' '}
                      <span className="text-[10px] font-normal text-slate-500">%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actionable AI Recommendation Card */}
              <div className="bg-purple-50/70 border border-purple-200 rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-purple-800 mb-1">
                  <Wrench className="w-4 h-4 text-purple-600" />
                  <span>คำแนะนำซ่อมบำรุงเชิงรุกจาก AI (Prescriptive Maintenance)</span>
                </div>
                <p className="text-xs text-purple-950 leading-relaxed font-medium">
                  {activePump.recommendation}
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400">
              กรุณาเลือกเครื่องสูบน้ำ
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
