import React from 'react'
import { CheckCircle2, AlertCircle } from 'lucide-react'

export interface SelectedObjectDetail {
  id: string
  name: string
  nameEn: string
  type: 'pump' | 'pipe' | 'tower' | 'intake' | 'zone' | 'sensor'
  description: string
  status: 'NORMAL' | 'WARNING' | 'CRITICAL' | 'RUN'
  flowRate: number
  pumpState: string
  pressure: number
  tankLevel: number
  extraInfo?: string
}

interface SelectedObjectCardProps {
  object: SelectedObjectDetail
}

export const SelectedObjectCard: React.FC<SelectedObjectCardProps> = ({ object }) => {
  const isHealthy = object.status === 'NORMAL' || object.status === 'RUN'

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Icon, Name & Description */}
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
              isHealthy ? 'bg-blue-50 text-blue-600' : 'bg-rose-50 text-rose-600'
            }`}
          >
            {isHealthy ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400 font-medium">อุปกรณ์ที่เลือก · Selected object</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  isHealthy
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                }`}
              >
                ● {object.status}
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-800 leading-tight mt-0.5">{object.name}</h3>
            <p className="text-xs text-slate-500">{object.description}</p>
          </div>
        </div>

        {/* Right: 4 Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4 shrink-0">
          {/* 1. อัตราการสูบขึ้นหอ */}
          <div className="bg-slate-50/80 border border-slate-100 rounded-xl px-3 py-2 text-right">
            <span className="text-[10px] text-slate-400 block">อัตราการสูบขึ้นหอ</span>
            <span className="text-sm font-bold font-mono text-slate-800">{object.flowRate.toFixed(1)} m³/h</span>
          </div>

          {/* 2. สถานะปั๊มสูบ */}
          <div className="bg-slate-50/80 border border-slate-100 rounded-xl px-3 py-2 text-right">
            <span className="text-[10px] text-slate-400 block">สถานะปั๊มสูบ</span>
            <span className="text-sm font-bold font-mono text-emerald-600">{object.pumpState}</span>
          </div>

          {/* 3. แรงดันส่งขึ้นหอ */}
          <div className="bg-slate-50/80 border border-slate-100 rounded-xl px-3 py-2 text-right">
            <span className="text-[10px] text-slate-400 block">แรงดันส่งขึ้นหอ</span>
            <span className="text-sm font-bold font-mono text-blue-600">{object.pressure.toFixed(2)} bar</span>
          </div>

          {/* 4. ระดับอ่าง */}
          <div className="bg-slate-50/80 border border-slate-100 rounded-xl px-3 py-2 text-right">
            <span className="text-[10px] text-slate-400 block">ระดับอ่าง</span>
            <span className="text-sm font-bold font-mono text-slate-800">{object.tankLevel.toFixed(1)} %</span>
          </div>
        </div>
      </div>
    </div>
  )
}
