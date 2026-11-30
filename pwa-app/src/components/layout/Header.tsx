import React from 'react'
import { Code2, Settings, Send } from 'lucide-react'
import { Sparkline } from '@/components/common/Sparkline'

interface HeaderProps {
  avgResponseMs: number
  title?: string
  subtitle?: string
}

export const Header: React.FC<HeaderProps> = ({
  avgResponseMs,
  title = 'ภาพรวม',
  subtitle = 'Overview'
}) => {
  const headerWaveData = [18, 22, 19, 24, 21, 26, 23, 27, 24, 28, 25]

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 shadow-sm">
      {/* Left Title & Status Pills */}
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-800 leading-tight">{title}</h1>
          <p className="text-[11px] text-slate-500">{subtitle}</p>
        </div>

        {/* Live Status Pill 1 */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>ระบบโหลดข้อมูลทำงาน</span>
        </div>

        {/* Live Status Pill 2 with Sparkline */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-sky-200/80 text-sky-800 text-xs font-medium">
          <span>ตอบสนองเฉลี่ย {avgResponseMs} ms</span>
          <Sparkline
            data={headerWaveData}
            color="#0284c7"
            width={48}
            height={16}
            strokeWidth={1.5}
          />
        </div>
      </div>

      {/* Right Action Buttons */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={() => window.open('/docs', '_blank')}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition shadow-xs"
        >
          <Code2 className="w-3.5 h-3.5 text-slate-500" />
          <span>โครงสร้างซอร์สโค้ด</span>
        </button>

        <button
          onClick={() => alert('ไฟล์โมเดล ML Tier 3 อยู่ที่ python-etl/models/')}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition shadow-xs"
        >
          <Settings className="w-3.5 h-3.5 text-slate-500" />
          <span>ไฟล์โมเดล</span>
        </button>

        <button
          onClick={() => alert('เชื่อมต่อ API การประปาส่วนภูมิภาคเรียบร้อย')}
          className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1a56db] rounded-lg hover:bg-blue-700 transition shadow-sm"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Feedback API</span>
        </button>
      </div>
    </header>
  )
}
