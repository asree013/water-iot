import React, { useState } from 'react'
import { Copy, Check, ArrowUp, ArrowDown } from 'lucide-react'
import { Sparkline } from '@/components/common/Sparkline'
import { PipelineMetrics } from '@/types/dashboard'

interface MQTTPipelineSectionProps {
  metrics: PipelineMetrics
  publishSparkline: number[]
  receiveSparkline: number[]
  dlqSparkline: number[]
  topicsSparkline: number[]
}

export const MQTTPipelineSection: React.FC<MQTTPipelineSectionProps> = ({
  metrics,
  publishSparkline,
  receiveSparkline,
  dlqSparkline,
  topicsSparkline
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs">
      {/* Header and Online Status Badge */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-800 leading-tight">
              การเชื่อมต่อ MQTT Broker แบบเรียลไทม์
            </h2>
            <span className="text-xs text-slate-400 font-normal">
              MQTT Broker — Real-Time Pipeline
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            แอปทำหน้าที่เป็น MQTT client เชื่อมต่อไปยัง Mosquitto broker จริง (ระบบ Docker) แล้ว publish/subscribe ข้อมูลเซนเซอร์บน topic {metrics.subscribedTopicFilter}
          </p>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>เชื่อมต่อแล้ว</span>
        </div>
      </div>

      {/* 3 Parameter Input-like Boxes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
        {/* Box 1: Broker URL */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-medium">Broker URL</div>
            <div className="text-xs font-mono font-semibold text-slate-700 mt-0.5">
              {metrics.brokerUrl}
            </div>
          </div>
          <button
            onClick={() => handleCopy('url', metrics.brokerUrl)}
            className="p-1 hover:bg-slate-200/70 rounded text-slate-400 hover:text-slate-600 transition"
            title="คัดลอก URL"
          >
            {copiedKey === 'url' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Box 2: Protocol QoS */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-medium">โปรโตคอล · QoS</div>
            <div className="text-xs font-semibold text-slate-700 mt-0.5">
              {metrics.protocol}
            </div>
          </div>
        </div>

        {/* Box 3: Client ID */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-medium">Client ID</div>
            <div className="text-xs font-mono font-semibold text-slate-700 mt-0.5">
              {metrics.clientId}
            </div>
          </div>
          <button
            onClick={() => handleCopy('client', metrics.clientId)}
            className="p-1 hover:bg-slate-200/70 rounded text-slate-400 hover:text-slate-600 transition"
            title="คัดลอก Client ID"
          >
            {copiedKey === 'client' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 4 Sparkline Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Publish */}
        <div className="border border-slate-200/80 rounded-xl p-3.5 bg-white flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold text-slate-700">ส่งออก (Publish)</div>
            <div className="text-[10px] text-slate-400">Messages published</div>
            <div className="text-xl font-extrabold text-slate-800 mt-1">
              {metrics.publishedCount.toLocaleString()}
            </div>
            <div className="flex items-center gap-1 text-[10px] text-blue-600 mt-1 font-medium">
              <ArrowUp className="w-3 h-3" />
              <span>ส่งไป broker</span>
            </div>
          </div>
          <div className="mt-2 flex justify-end">
            <Sparkline data={publishSparkline} color="#2563eb" width={110} height={28} strokeWidth={2.5} />
          </div>
        </div>

        {/* Card 2: Subscribe */}
        <div className="border border-slate-200/80 rounded-xl p-3.5 bg-white flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold text-slate-700">รับเข้า (Subscribe)</div>
            <div className="text-[10px] text-slate-400">Messages received</div>
            <div className="text-xl font-extrabold text-slate-800 mt-1">
              {metrics.receivedCount.toLocaleString()}
            </div>
            <div className="flex items-center gap-1 text-[10px] text-emerald-600 mt-1 font-medium">
              <ArrowDown className="w-3 h-3" />
              <span>รับกลับจาก broker</span>
            </div>
          </div>
          <div className="mt-2 flex justify-end">
            <Sparkline data={receiveSparkline} color="#059669" width={110} height={28} strokeWidth={2.5} />
          </div>
        </div>

        {/* Card 3: Dead Letter Queue */}
        <div className="border border-slate-200/80 rounded-xl p-3.5 bg-white flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold text-slate-700">ส่งเข้า DLQ</div>
            <div className="text-[10px] text-slate-400">Dead Letter Queue</div>
            <div className="text-xl font-extrabold text-slate-800 mt-1">
              {metrics.dlqCount}
            </div>
            <div className="text-[10px] text-amber-600 mt-1 font-medium">
              Asset ID ไม่ถูกต้อง
            </div>
          </div>
          <div className="mt-2 flex justify-end">
            <Sparkline data={dlqSparkline} color="#d97706" width={110} height={28} strokeWidth={2.5} />
          </div>
        </div>

        {/* Card 4: Subscribed Topics */}
        <div className="border border-slate-200/80 rounded-xl p-3.5 bg-white flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold text-slate-700">Topics ที่ subscribe</div>
            <div className="text-[10px] text-slate-400">Subscribed topics</div>
            <div className="text-xl font-extrabold text-slate-800 mt-1">
              {metrics.subscribedTopicsCount}
            </div>
            <div className="text-[10px] text-purple-600 mt-1 font-mono">
              {metrics.subscribedTopicFilter}
            </div>
          </div>
          <div className="mt-2 flex justify-end">
            <Sparkline
              data={topicsSparkline}
              color="#9333ea"
              fillColor="#c084fc"
              width={110}
              height={28}
              strokeWidth={2.5}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
