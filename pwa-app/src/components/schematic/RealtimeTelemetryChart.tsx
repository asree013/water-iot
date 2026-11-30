import React, { useState, useEffect, useMemo } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid
} from 'recharts'
import {
  Activity,
  Gauge,
  Waves,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react'
import { SelectedObjectDetail } from './SelectedObjectCard'

interface TelemetryDataPoint {
  time: string
  pressure: number
  flowRate: number
  threshold: number
  targetPressure: number
}

interface RealtimeTelemetryChartProps {
  selectedObject: SelectedObjectDetail
  isPressureDrop: boolean
  isPumpAbnormal: boolean
  currentPressure: number
}

export const RealtimeTelemetryChart: React.FC<RealtimeTelemetryChartProps> = ({
  selectedObject,
  isPressureDrop,
  isPumpAbnormal,
  currentPressure
}) => {
  // Chart Display Mode: 'dual' | 'pressure' | 'flow'
  const [activeTab, setActiveTab] = useState<'dual' | 'pressure' | 'flow'>('dual')
  // Window size: number of points to keep in the chart
  const [windowSize, setWindowSize] = useState<number>(20)

  // Initial historic series of 15 points
  const [dataPoints, setDataPoints] = useState<TelemetryDataPoint[]>(() => {
    const points: TelemetryDataPoint[] = []
    const now = Date.now()
    const baseFlow = selectedObject.flowRate || 78.8

    for (let i = 15; i >= 1; i--) {
      const t = new Date(now - i * 4000)
      const timeStr = t.toTimeString().split(' ')[0]
      // Normal variation
      const jitterPressure = 3.12 + (Math.sin(i * 0.8) * 0.12)
      const jitterFlow = baseFlow + (Math.cos(i * 0.7) * 2.5)

      points.push({
        time: timeStr,
        pressure: parseFloat(jitterPressure.toFixed(2)),
        flowRate: parseFloat(jitterFlow.toFixed(1)),
        threshold: 2.0,
        targetPressure: 3.2
      })
    }
    return points
  })

  // Append real-time data point every 3.5 seconds or when simulated state changes
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date()
      const timeStr = now.toTimeString().split(' ')[0]

      // Determine pressure based on demo state or slight real-time fluctuations
      let newPressure = currentPressure
      if (!isPressureDrop) {
        const jitter = (Math.random() - 0.5) * 0.14
        newPressure = parseFloat((3.15 + jitter).toFixed(2))
      } else {
        const dropJitter = (Math.random() - 0.5) * 0.08
        newPressure = parseFloat((1.82 + dropJitter).toFixed(2))
      }

      // Determine flow rate based on abnormal pump state
      let newFlow = selectedObject.flowRate || 78.8
      if (isPumpAbnormal && selectedObject.id === 'PUMP_01') {
        newFlow = 0.0
      } else if (isPressureDrop) {
        newFlow = parseFloat((newFlow * 1.15 + (Math.random() - 0.5) * 3).toFixed(1))
      } else {
        newFlow = parseFloat((newFlow + (Math.random() - 0.5) * 2.2).toFixed(1))
      }

      setDataPoints(prev => {
        const updated = [
          ...prev,
          {
            time: timeStr,
            pressure: newPressure,
            flowRate: Math.max(0, newFlow),
            threshold: 2.0,
            targetPressure: 3.2
          }
        ]
        return updated.slice(-windowSize)
      })
    }, 3500)

    return () => clearInterval(interval)
  }, [currentPressure, isPressureDrop, isPumpAbnormal, selectedObject.id, selectedObject.flowRate, windowSize])

  // Summary Metrics from current data
  const latestPoint = dataPoints[dataPoints.length - 1] || {
    pressure: currentPressure,
    flowRate: selectedObject.flowRate
  }

  const avgPressure = useMemo(() => {
    if (dataPoints.length === 0) return 0
    const sum = dataPoints.reduce((acc, p) => acc + p.pressure, 0)
    return (sum / dataPoints.length).toFixed(2)
  }, [dataPoints])

  const avgFlow = useMemo(() => {
    if (dataPoints.length === 0) return 0
    const sum = dataPoints.reduce((acc, p) => acc + p.flowRate, 0)
    return (sum / dataPoints.length).toFixed(1)
  }, [dataPoints])

  const isCriticalPressure = latestPoint.pressure < 2.0

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isCriticalPressure
                ? 'bg-rose-50 text-rose-600 border border-rose-200 animate-pulse'
                : 'bg-blue-50 text-blue-600 border border-blue-200'
            }`}
          >
            <Activity className="w-5 h-5" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-800">
                กราฟแนวโน้มเรียลไทม์ · Real-Time Telemetry Trends
              </h3>
              <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live SSE Telemetry
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              ติดตามแรงดัน (Pressure) และอัตราการไหล (Flow Rate) ของ{' '}
              <span className="font-semibold text-slate-700">{selectedObject.name}</span> แบบต่อเนื่อง
            </p>
          </div>
        </div>

        {/* Controls: Mode Switcher & Points Limit */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Tab Filter */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl text-xs font-semibold text-slate-600">
            <button
              onClick={() => setActiveTab('dual')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'dual' ? 'bg-white text-blue-600 shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              แสดงคู่ (Dual)
            </button>
            <button
              onClick={() => setActiveTab('pressure')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'pressure' ? 'bg-white text-sky-600 shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              แรงดัน (Pressure)
            </button>
            <button
              onClick={() => setActiveTab('flow')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'flow' ? 'bg-white text-emerald-600 shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              อัตราไหล (Flow)
            </button>
          </div>

          {/* Points window selector */}
          <select
            value={windowSize}
            onChange={e => setWindowSize(Number(e.target.value))}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={15}>15 จุดล่าสุด</option>
            <option value={20}>20 จุดล่าสุด</option>
            <option value={30}>30 จุดล่าสุด</option>
          </select>
        </div>
      </div>

      {/* 2. Real-time Status Metric Badges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Pressure Current */}
        <div
          className={`rounded-xl p-3 border transition-colors ${
            isCriticalPressure
              ? 'bg-rose-50/80 border-rose-300'
              : 'bg-sky-50/60 border-sky-200'
          }`}
        >
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-600 font-semibold flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-sky-600" />
              แรงดันปัจจุบัน
            </span>
            {isCriticalPressure ? (
              <span className="text-[10px] text-rose-700 font-bold bg-rose-100 px-1.5 py-0.5 rounded">
                ต่ำกว่าเกณฑ์!
              </span>
            ) : (
              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-1.5 py-0.5 rounded">
                ปกติ
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-1.5">
            <span
              className={`text-2xl font-black font-mono ${
                isCriticalPressure ? 'text-rose-600' : 'text-sky-700'
              }`}
            >
              {latestPoint.pressure.toFixed(2)}
            </span>
            <span className="text-xs font-semibold text-slate-500">bar</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            เฉลี่ย: {avgPressure} bar · เกณฑ์ต่ำสุด: 2.0 bar
          </span>
        </div>

        {/* Flow Rate Current */}
        <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-600 font-semibold flex items-center gap-1.5">
              <Waves className="w-3.5 h-3.5 text-emerald-600" />
              อัตราการไหล
            </span>
            <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-1.5 py-0.5 rounded">
              {isPumpAbnormal ? 'ปั๊มทริป' : 'จ่ายน้ำปกติ'}
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black font-mono text-emerald-700">
              {latestPoint.flowRate.toFixed(1)}
            </span>
            <span className="text-xs font-semibold text-slate-500">m³/h</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            เฉลี่ย: {avgFlow} m³/h · สถานะปั๊ม: {selectedObject.pumpState}
          </span>
        </div>

        {/* Operating Range Criteria */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
          <div className="text-xs text-slate-600 font-semibold mb-1 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
            เกณฑ์ควบคุม กปภ.
          </div>
          <div className="text-sm font-bold text-slate-800">
            2.50 – 4.00 <span className="text-xs font-normal text-slate-500">bar</span>
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">
            แรงดันท่อประธานมาตรฐานความมั่นคง
          </span>
        </div>

        {/* Burst Risk Indicator */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
          <div className="text-xs text-slate-600 font-semibold mb-1 flex items-center gap-1.5">
            <AlertTriangle
              className={`w-3.5 h-3.5 ${isCriticalPressure ? 'text-rose-500' : 'text-slate-400'}`}
            />
            การเตือนภัยท่อแตก (Burst)
          </div>
          <div
            className={`text-sm font-bold ${
              isCriticalPressure ? 'text-rose-600' : 'text-emerald-600'
            }`}
          >
            {isCriticalPressure ? '🚨 ตรวจพบแรงดันวิกฤต' : '✅ แรงดันเสถียร'}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">
            {isCriticalPressure
              ? 'แจ้งซ่อม OCS ท่อประธานแตกรั่วฉุกเฉิน'
              : 'ไม่มีการรั่วไหลรุนแรง'}
          </span>
        </div>
      </div>

      {/* 3. Recharts Visualizations */}
      <div className="space-y-4">
        {/* Pressure Chart */}
        {(activeTab === 'dual' || activeTab === 'pressure') && (
          <div className="bg-slate-50/70 rounded-xl p-4 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                <span className="text-xs font-bold text-slate-700">
                  แนวโน้มแรงดันน้ำในท่อ (Pressure - bar)
                </span>
                <span className="text-[10px] text-slate-400">· เส้นประแดงคือเกณฑ์วิกฤต 2.0 bar</span>
              </div>
              <span className="text-xs font-mono font-bold text-sky-700">
                {latestPoint.pressure.toFixed(2)} bar
              </span>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={dataPoints}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="pressureGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={isCriticalPressure ? '#f43f5e' : '#0284c7'} stopOpacity={0.35} />
                      <stop offset="95%" stopColor={isCriticalPressure ? '#f43f5e' : '#0284c7'} stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    tickLine={false}
                    axisLine={{ stroke: '#cbd5e1' }}
                  />
                  <YAxis
                    domain={[0, 4.5]}
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    tickLine={false}
                    axisLine={{ stroke: '#cbd5e1' }}
                    unit=" b"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.92)',
                      border: '1px solid #334155',
                      borderRadius: '0.75rem',
                      fontSize: '11px',
                      color: '#fff'
                    }}
                    formatter={(val: number) => [`${val.toFixed(2)} bar`, 'แรงดัน']}
                    labelFormatter={(label: string) => `เวลา: ${label}`}
                  />
                  {/* Alert threshold 2.0 bar */}
                  <ReferenceLine
                    y={2.0}
                    stroke="#f43f5e"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                    label={{
                      value: 'เกณฑ์วิกฤต 2.0 bar',
                      fill: '#f43f5e',
                      fontSize: 10,
                      position: 'insideBottomRight'
                    }}
                  />
                  {/* Target optimal pressure 3.2 bar */}
                  <ReferenceLine
                    y={3.2}
                    stroke="#0284c7"
                    strokeDasharray="2 2"
                    strokeWidth={1}
                    label={{
                      value: 'เป้าหมาย 3.2 bar',
                      fill: '#0284c7',
                      fontSize: 10,
                      position: 'insideTopRight'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="pressure"
                    stroke={isCriticalPressure ? '#f43f5e' : '#0284c7'}
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#pressureGradient)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Flow Rate Chart */}
        {(activeTab === 'dual' || activeTab === 'flow') && (
          <div className="bg-slate-50/70 rounded-xl p-4 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-xs font-bold text-slate-700">
                  แนวโน้มอัตราการไหลของน้ำ (Flow Rate - m³/h)
                </span>
                <span className="text-[10px] text-slate-400">· Telemetry จากมาตรวัดน้ำประธาน</span>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-700">
                {latestPoint.flowRate.toFixed(1)} m³/h
              </span>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={dataPoints}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="flowGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    tickLine={false}
                    axisLine={{ stroke: '#cbd5e1' }}
                  />
                  <YAxis
                    domain={[0, 'auto']}
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    tickLine={false}
                    axisLine={{ stroke: '#cbd5e1' }}
                    unit=" m³"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.92)',
                      border: '1px solid #334155',
                      borderRadius: '0.75rem',
                      fontSize: '11px',
                      color: '#fff'
                    }}
                    formatter={(val: number) => [`${val.toFixed(1)} m³/h`, 'อัตราไหล']}
                    labelFormatter={(label: string) => `เวลา: ${label}`}
                  />
                  <Area
                    type="monotone"
                    dataKey="flowRate"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#flowGradient)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
