import React from 'react'
import { Pause, Play, Eye, Terminal } from 'lucide-react'
import { LiveLogMessage } from '@/types/dashboard'

interface LiveMessageLogProps {
  logs: LiveLogMessage[]
  isPaused: boolean
  onTogglePause: () => void
  onClear: () => void
}

export const LiveMessageLog: React.FC<LiveMessageLogProps> = ({
  logs,
  isPaused,
  onTogglePause,
  onClear
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col h-full">
      {/* Header with Title and Action Buttons */}
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-slate-500" />
          <h2 className="text-sm font-bold text-slate-800">
            สตรีมข้อความสด <span className="text-slate-400 font-normal">· Live message log</span>
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onTogglePause}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg border transition ${
              isPaused
                ? 'bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {isPaused ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3 fill-current" />}
            <span>{isPaused ? 'Resume' : 'Pause'}</span>
          </button>

          <button
            onClick={onClear}
            className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition"
          >
            <Eye className="w-3 h-3 text-slate-500" />
            <span>ดูทั้งหมด</span>
          </button>
        </div>
      </div>

      {/* Table Container with Fixed Header */}
      <div className="overflow-x-auto flex-1 max-h-[460px] overflow-y-auto pr-1">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/60 text-slate-500 font-semibold sticky top-0 z-10 backdrop-blur-xs">
              <th className="py-2.5 px-3">เวลา</th>
              <th className="py-2.5 px-3">Response Time</th>
              <th className="py-2.5 px-3">Topic</th>
              <th className="py-2.5 px-3 text-center">QoS</th>
              <th className="py-2.5 px-3">ข้อความ</th>
              <th className="py-2.5 px-3 text-right">Asset</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400 font-sans">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping" />
                    <p className="text-xs text-slate-500 font-medium">กำลังเชื่อมต่อและรอรับสตรีมข้อความ Real-time ผ่าน SSE...</p>
                    <p className="text-[11px] text-slate-400 font-mono">GET /api/v1/sse-water-data/telemetry</p>
                  </div>
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2 px-3 text-slate-600 whitespace-nowrap">{log.timestamp}</td>
                  <td className="py-2 px-3 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-semibold text-[10px]">
                      {log.responseTimeMs} ms
                    </span>
                  </td>
                  <td className="py-2 px-3 text-slate-700 whitespace-nowrap font-medium font-sans">
                    {log.topic}
                  </td>
                  <td className="py-2 px-3 text-center whitespace-nowrap">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px] border border-emerald-200">
                      QoS {log.qos}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-slate-500 max-w-[280px] truncate">
                    {log.payload}
                  </td>
                  <td className="py-2 px-3 text-right whitespace-nowrap font-sans">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold text-[10px] border border-slate-200">
                      {log.assetId}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
