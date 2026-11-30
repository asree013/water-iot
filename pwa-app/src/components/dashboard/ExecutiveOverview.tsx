import React from 'react'
import { Wifi, ShieldAlert, Gauge, Database } from 'lucide-react'
import { PipelineMetrics } from '@/types/dashboard'

interface ExecutiveOverviewProps {
  metrics: PipelineMetrics
}

export const ExecutiveOverview: React.FC<ExecutiveOverviewProps> = ({ metrics }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs">
      <div className="mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-slate-800 leading-tight">ภาพรวมระบบ</h2>
          <span className="text-xs text-slate-400 font-normal">Executive Overview</span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          รับข้อมูลดิบและบันทึกข้อมูลย้อนหลัง พร้อมอัปเดตสถานะการทำงานอัตโนมัติ
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Broker State */}
        <div className="border border-slate-200/80 rounded-xl p-4 flex items-start gap-3.5 hover:border-blue-200 transition bg-slate-50/30">
          <div className="w-10 h-10 rounded-xl bg-sky-100/80 text-sky-600 flex items-center justify-center shrink-0">
            <Wifi className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500">สถานะการเชื่อมต่อ</div>
            <div className="text-[10px] text-slate-400">Broker state</div>
            <div className="text-lg font-bold text-sky-600 mt-1">ออนไลน์</div>
            <div className="text-[10px] text-slate-400 mt-0.5">หัวข้อ MQTT ที่ตอบสน pwa/telemetry/#</div>
          </div>
        </div>

        {/* Card 2: Critical Assets */}
        <div className="border border-slate-200/80 rounded-xl p-4 flex items-start gap-3.5 hover:border-purple-200 transition bg-slate-50/30">
          <div className="w-10 h-10 rounded-xl bg-purple-100/80 text-purple-600 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500">อุปกรณ์วิกฤต</div>
            <div className="text-[10px] text-slate-400">Critical assets</div>
            <div className="text-lg font-bold text-purple-700 mt-1">{metrics.criticalAssetsCount}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">อิงเกณฑ์ Health Score และแรงดัน</div>
          </div>
        </div>

        {/* Card 3: Pipe Pressure */}
        <div className="border border-slate-200/80 rounded-xl p-4 flex items-start gap-3.5 hover:border-emerald-200 transition bg-slate-50/30">
          <div className="w-10 h-10 rounded-xl bg-emerald-100/80 text-emerald-600 flex items-center justify-center shrink-0">
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500">แรงดัน PIPE_01</div>
            <div className="text-[10px] text-slate-400">PIPE_01 pressure</div>
            <div className="text-lg font-bold text-slate-800 mt-1">
              {metrics.pipe01Pressure} <span className="text-xs font-normal text-slate-500">bar</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">เกณฑ์แรงดันต่ำ: ต่ำกว่า 2.0 bar</div>
          </div>
        </div>

        {/* Card 4: DLQ Records */}
        <div className="border border-slate-200/80 rounded-xl p-4 flex items-start gap-3.5 hover:border-blue-200 transition bg-slate-50/30">
          <div className="w-10 h-10 rounded-xl bg-blue-100/80 text-blue-600 flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-500">รายการใน DLQ</div>
            <div className="text-[10px] text-slate-400">DLQ records</div>
            <div className="text-lg font-bold text-slate-800 mt-1">{metrics.dlqTotalRecords}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">ID คีย์ที่ไม่เข้าเงื่อนไขหลัก</div>
          </div>
        </div>
      </div>
    </div>
  )
}
