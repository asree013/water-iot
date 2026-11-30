import React from 'react'
import {
  Activity,
  RefreshCw,
  Clock,
  RotateCcw,
  ShieldCheck,
  Database,
  CheckCircle2
} from 'lucide-react'
import { PipelineMetrics } from '@/types/dashboard'

interface RealtimeStatusWidgetProps {
  metrics: PipelineMetrics
}

export const RealtimeStatusWidget: React.FC<RealtimeStatusWidgetProps> = ({ metrics }) => {
  const currentTime = new Date().toLocaleTimeString('th-TH', { hour12: false })

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col justify-between h-full">
      {/* Title */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-sm font-bold text-slate-800">
            สถานะการรับข้อมูลเรียลไทม์
          </h2>
          <span className="text-[10px] text-slate-400">Real-Time Pipeline Status</span>
        </div>
        <p className="text-[11px] text-slate-500 leading-tight mb-3">
          โหลดข้อมูลใหม่ทุก 5 วินาที พร้อมวัด Response Time, บันทึกข้อมูล และตรวจความเชื่อมต่อใหม่
        </p>

        <div className="flex items-center gap-1.5 mb-4 text-xs font-semibold text-emerald-600">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          <span>ออนไลน์</span>
        </div>

        {/* Primary Blue Gradient Card with Gauge/Status */}
        <div className="bg-gradient-to-br from-blue-50/90 via-sky-50/60 to-indigo-50/80 border border-blue-100 rounded-xl p-4 mb-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[10px] text-blue-900/70 font-medium">สถานะ Pipeline</div>
                <div className="text-[9px] text-blue-600">Pipeline state</div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-sm font-bold text-blue-700">ออนไลน์</div>
              <div className="text-[10px] text-slate-400 mt-0.5">อัปเดตล่าสุด: {currentTime}</div>
            </div>
          </div>

          {/* Response Progress Bar */}
          <div className="mt-3.5 pt-3 border-t border-blue-200/50">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[11px] font-semibold text-slate-600">Response</span>
              <span className="text-sm font-bold text-blue-700 font-mono">
                {metrics.latestResponseMs} ms
              </span>
            </div>
            <div className="w-full bg-blue-200/60 h-2 rounded-full overflow-hidden">
              <div
                className="bg-blue-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, (metrics.latestResponseMs / 500) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* 4 Details Rows */}
        <div className="space-y-3 text-xs mb-4">
          {/* Row 1: รอบโหลดข้อมูล */}
          <div className="flex items-start justify-between pb-2.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <div className="font-semibold text-slate-700">รอบโหลดข้อมูล</div>
                <div className="text-[10px] text-slate-400">Data loader · บันทึกข้อมูลเข้าระบบ</div>
              </div>
            </div>
            <span className="font-bold text-blue-600 text-xs">5 วินาที/รอบ</span>
          </div>

          {/* Row 2: เวลาตอบสนองล่าสุด */}
          <div className="flex items-start justify-between pb-2.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <div className="font-semibold text-slate-700">เวลาตอบสนองล่าสุด</div>
                <div className="text-[10px] text-slate-400">Latest response · เฉลี่ย {metrics.avgResponseMs} ms</div>
              </div>
            </div>
            <span className="font-bold text-blue-600 text-xs font-mono">{metrics.latestResponseMs} ms</span>
          </div>

          {/* Row 3: โหลดรอบถัดไป */}
          <div className="flex items-start justify-between pb-2.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <div className="font-semibold text-slate-700">โหลดรอบถัดไป</div>
                <div className="text-[10px] text-slate-400">Next load · อัปเดตอัตโนมัติ</div>
              </div>
            </div>
            <span className="font-bold text-slate-800 text-xs font-mono">{metrics.nextLoadSeconds}s</span>
          </div>

          {/* Row 4: เวลาเชื่อมต่อใหม่ */}
          <div className="flex items-start justify-between pb-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <div className="font-semibold text-slate-700">เวลาเชื่อมต่อใหม่</div>
                <div className="text-[10px] text-slate-400">Reconnect SLA · อยู่ในเกณฑ์ 30 วินาที</div>
              </div>
            </div>
            <span className="font-bold text-emerald-600 text-xs">พร้อม</span>
          </div>
        </div>
      </div>

      {/* 4 Status Checklist Pills */}
      <div className="space-y-1.5 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-2 text-[11px] text-slate-600">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          <span>ระบบทำงานปกติ <span className="text-[10px] text-slate-400">(All systems operational)</span></span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-600">
          <Clock className="w-3.5 h-3.5 text-blue-500" />
          <span>ความเร็วเฉลี่ย <span className="font-semibold text-slate-800">{metrics.avgResponseMs} ms</span></span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-600">
          <Database className="w-3.5 h-3.5 text-indigo-500" />
          <span>ข้อมูลถูกบันทึก <span className="text-[10px] text-slate-400">(Data stored in TimescaleDB)</span></span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-600">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          <span>การเชื่อมต่อเสถียร <span className="text-[10px] text-slate-400">(Stable connection)</span></span>
        </div>
      </div>
    </div>
  )
}
