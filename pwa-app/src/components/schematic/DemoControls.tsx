import React from 'react'
import {
  RotateCcw,
  WifiOff,
  RefreshCw,
  Activity,
  Gauge,
  AlertTriangle,
  Volume2,
  VolumeX
} from 'lucide-react'

interface DemoControlsProps {
  onLoadNow: () => void
  onToggleNetwork: () => void
  isNetworkDown: boolean
  onTogglePumpAbnormal: () => void
  isPumpAbnormal: boolean
  onTogglePressureDrop: () => void
  isPressureDrop: boolean
  onInjectWrongId: () => void
  onToggleAlarmSound: () => void
  isAlarmSoundOn: boolean
  isLoading: boolean
}

export const DemoControls: React.FC<DemoControlsProps> = ({
  onLoadNow,
  onToggleNetwork,
  isNetworkDown,
  onTogglePumpAbnormal,
  isPumpAbnormal,
  onTogglePressureDrop,
  isPressureDrop,
  onInjectWrongId,
  onToggleAlarmSound,
  isAlarmSoundOn,
  isLoading
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
            <span className="text-xs font-bold">⚙</span>
          </div>
          <h2 className="text-sm font-bold text-slate-800">
            แผงควบคุมสาธิต <span className="text-slate-400 font-normal">Demo Controls — กดเพื่อทดสอบแต่ละสถานการณ์</span>
          </h2>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>กำลังโหลดข้อมูลทุก 5 วินาที</span>
        </div>
      </div>

      {/* Buttons Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {/* 1. โหลดเดี๋ยวนี้ */}
        <button
          onClick={onLoadNow}
          disabled={isLoading}
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition text-left group"
        >
          <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-700 leading-none">โหลดเดี๋ยวนี้</div>
            <div className="text-[10px] text-slate-400 mt-1">Load Now</div>
          </div>
        </button>

        {/* 2. ตัดการเชื่อมต่อ */}
        <button
          onClick={onToggleNetwork}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border transition text-left ${
            isNetworkDown
              ? 'border-rose-400 bg-rose-50 text-rose-700'
              : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              isNetworkDown ? 'bg-rose-200 text-rose-700' : 'bg-rose-50 text-rose-600'
            }`}
          >
            <WifiOff className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-xs font-bold text-rose-600 leading-none">
              {isNetworkDown ? 'ต่อสัญญาณแล้ว' : 'ตัดการเชื่อมต่อ'}
            </div>
            <div className="text-[10px] text-slate-400 mt-1">Network Down</div>
          </div>
        </button>

        {/* 3. เชื่อมต่อใหม่อัตโนมัติ */}
        <button
          onClick={onLoadNow}
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition text-left"
        >
          <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <RotateCcw className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-700 leading-none">เชื่อมต่อใหม่</div>
            <div className="text-[10px] text-slate-400 mt-1">Auto Reconnect</div>
          </div>
        </button>

        {/* 4. ปั๊มผิดปกติ */}
        <button
          onClick={onTogglePumpAbnormal}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border transition text-left ${
            isPumpAbnormal
              ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
              : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              isPumpAbnormal ? 'bg-indigo-200 text-indigo-700' : 'bg-indigo-50 text-indigo-600'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-xs font-bold text-indigo-700 leading-none">
              ปั๊มผิดปกติ · {isPumpAbnormal ? 'เปิด' : 'ปิด'}
            </div>
            <div className="text-[10px] text-slate-400 mt-1">Pump Abnormal</div>
          </div>
        </button>

        {/* 5. แรงดันตก */}
        <button
          onClick={onTogglePressureDrop}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border transition text-left ${
            isPressureDrop
              ? 'border-amber-400 bg-amber-50 text-amber-700'
              : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              isPressureDrop ? 'bg-amber-200 text-amber-700' : 'bg-amber-50 text-amber-600'
            }`}
          >
            <Gauge className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-xs font-bold text-amber-700 leading-none">
              แรงดันตก · {isPressureDrop ? 'เปิด' : 'ปิด'}
            </div>
            <div className="text-[10px] text-slate-400 mt-1">Pressure Drop</div>
          </div>
        </button>

        {/* 6. ส่ง ID ผิด Inject UNKNOWN_42 */}
        <button
          onClick={onInjectWrongId}
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition text-left"
        >
          <div className="w-7 h-7 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-700 leading-none">ส่ง ID ผิด</div>
            <div className="text-[10px] text-slate-400 mt-1">Inject UNKNOWN_42</div>
          </div>
        </button>

        {/* 7. เสียงเตือนเปิด/ปิด */}
        <button
          onClick={onToggleAlarmSound}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border transition text-left ${
            isAlarmSoundOn
              ? 'border-amber-400 bg-amber-50/70 text-amber-800'
              : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              isAlarmSoundOn ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
            }`}
          >
            {isAlarmSoundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </div>
          <div>
            <div className="text-xs font-bold text-amber-700 leading-none">
              {isAlarmSoundOn ? 'เสียงเตือนเปิด' : 'เสียงเตือนปิด'}
            </div>
            <div className="text-[10px] text-slate-400 mt-1">Alarm Sound {isAlarmSoundOn ? 'On' : 'Off'}</div>
          </div>
        </button>
      </div>
    </div>
  )
}
