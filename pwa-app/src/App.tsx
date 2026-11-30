import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { OverviewDashboard } from '@/pages/OverviewDashboard'
import { SchematicPage } from '@/pages/SchematicPage'
import { PredictiveMaintenancePage } from '@/pages/PredictiveMaintenancePage'
import { DemandForecastPage } from '@/pages/DemandForecastPage'
import { AIChatbotPage } from '@/pages/AIChatbotPage'
import { useRealtimeStream } from '@/hooks/useRealtimeStream'
import { Database, CheckSquare } from 'lucide-react'

function App() {
  const location = useLocation()
  const { metrics } = useRealtimeStream()

  // Dynamic header titles based on current route
  const getHeaderInfo = () => {
    const path = location.pathname
    if (path.startsWith('/gis') || path.startsWith('/schematic')) {
      return { title: 'แผนผังระบบ', subtitle: 'Schematic & GIS Network' }
    }
    if (path.startsWith('/forecast') || path.startsWith('/demand-forecast')) {
      return { title: 'พยากรณ์ความต้องการน้ำ', subtitle: 'Water Demand Forecasting (24h / 7d Ahead)' }
    }
    if (path.startsWith('/predictive')) {
      return { title: 'บำรุงรักษา AI', subtitle: 'Predictive Maintenance' }
    }
    if (path.startsWith('/chatbot') || path.startsWith('/ai-assistant')) {
      return { title: 'ผู้ช่วย AI (Chatbot)', subtitle: 'PWA Operations AI Copilot (Tier 4 RAG)' }
    }
    if (path.startsWith('/data-dlq')) {
      return { title: 'ข้อมูล & DLQ', subtitle: 'Data & Dead Letter Queue' }
    }
    if (path.startsWith('/evaluation')) {
      return { title: 'เกณฑ์ประเมิน', subtitle: 'Evaluation' }
    }
    return { title: 'ภาพรวม', subtitle: 'Overview' }
  }

  const { title, subtitle } = getHeaderInfo()

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f1f5f9] text-slate-800 font-sans">
      {/* 1. Left Sidebar with Route Navigation */}
      <Sidebar />

      {/* 2. Main Content Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <Header avgResponseMs={metrics.avgResponseMs} title={title} subtitle={subtitle} />

        {/* Scrollable Dashboard Body with React Router */}
        <main className="flex-1 overflow-y-auto p-5 space-y-4">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<OverviewDashboard />} />
            <Route path="/gis" element={<SchematicPage />} />
            <Route path="/gis/:provinceId" element={<SchematicPage />} />
            <Route path="/schematic" element={<Navigate to="/gis" replace />} />

            {/* Water Demand Forecasting AI */}
            <Route path="/forecast" element={<DemandForecastPage />} />
            <Route path="/demand-forecast" element={<Navigate to="/forecast" replace />} />

            {/* Predictive Maintenance AI */}
            <Route path="/predictive" element={<PredictiveMaintenancePage />} />

            {/* AI Assistant Chatbot (Tier 4 RAG) */}
            <Route path="/chatbot" element={<AIChatbotPage />} />
            <Route path="/ai-assistant" element={<Navigate to="/chatbot" replace />} />

            <Route
              path="/data-dlq"
              element={
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3 shadow-xs max-w-2xl mx-auto my-12">
                  <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                    <Database className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-800">ข้อมูล & DLQ (Dead Letter Queue)</h3>
                  <p className="text-xs text-slate-500">
                    ตรวจสอบและแก้ไขข้อมูล Telemetry ที่ตกเกณฑ์ DLQ Validation เพื่อส่งเข้า TimescaleDB
                  </p>
                </div>
              }
            />

            <Route
              path="/evaluation"
              element={
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3 shadow-xs max-w-2xl mx-auto my-12">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckSquare className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-800">เกณฑ์ประเมินผลงาน (TOR Evaluation)</h3>
                  <p className="text-xs text-slate-500">
                    ติดตามความสอดคล้องตามเกณฑ์ TOR ครบทุก Tier: IoT Ingestion, AI Models, และ PWA Dashboard
                  </p>
                </div>
              }
            />

            {/* Fallback 404 */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default App
