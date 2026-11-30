import React, { useState, useRef } from 'react'
import {
  Camera,
  ZoomIn,
  ZoomOut,
  Compass
} from 'lucide-react'
import { SupplyDemandCard } from './SupplyDemandCard'
import { SelectedObjectDetail } from './SelectedObjectCard'
import { ProvinceData } from './ThailandGISMap'

interface DigitalTwinCanvasProps {
  province: ProvinceData
  selectedObject: SelectedObjectDetail
  onSelectObject: (obj: SelectedObjectDetail) => void
  isPumpAbnormal: boolean
  isPressureDrop: boolean
  currentPressure: number
  onBackToThailand: () => void
}

export const DigitalTwinCanvas: React.FC<DigitalTwinCanvasProps> = ({
  province,
  selectedObject: _selectedObject,
  onSelectObject,
  isPumpAbnormal,
  isPressureDrop,
  currentPressure,
  onBackToThailand
}) => {
  // Layer visibility state
  const [layers, setLayers] = useState({
    network: true,
    sensors: true,
    buildings: true,
    dmaZone: true
  })

  // Camera preset state
  const [cameraFocus, setCameraFocus] = useState<
    'pump' | 'tower' | 'zone' | 'street' | 'top' | '3d'
  >('3d')

  // Pan and Zoom transform state
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 })
  const [isDragging, setIsDragging] = useState(false)
  const dragStartRef = useRef({ x: 0, y: 0 })

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    dragStartRef.current = { x: e.clientX - transform.x, y: e.clientY - transform.y }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    setTransform(prev => ({
      ...prev,
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y
    }))
  }

  const handleMouseUp = () => setIsDragging(false)

  const handleZoom = (delta: number) => {
    setTransform(prev => ({
      ...prev,
      scale: Math.max(0.7, Math.min(2.5, prev.scale + delta))
    }))
  }

  const handleResetCamera = () => {
    setTransform({ x: 0, y: 0, scale: 1 })
    setCameraFocus('3d')
  }

  const applyCameraPreset = (preset: 'pump' | 'tower' | 'zone' | 'street' | 'top' | '3d') => {
    setCameraFocus(preset)
    if (preset === 'pump') {
      setTransform({ x: -120, y: 60, scale: 1.4 })
      onSelectObject({
        id: 'PUMP_01',
        name: 'PUMP_01 (ปั๊มสูบจ่ายประธาน)',
        nameEn: 'Main Distribution Pump 01',
        type: 'pump',
        description: 'สถานีสูบจ่ายน้ำหลัก · มอเตอร์ 45 kW ISO 10816-3 Zone A',
        status: isPumpAbnormal ? 'WARNING' : 'RUN',
        flowRate: 49.2,
        pumpState: isPumpAbnormal ? 'TRIP' : 'RUN',
        pressure: currentPressure,
        tankLevel: 84.6
      })
    } else if (preset === 'tower') {
      setTransform({ x: 140, y: -40, scale: 1.3 })
      onSelectObject({
        id: 'WT-01',
        name: 'หอเก็บน้ำ WT-01 LEVEL SENSOR',
        nameEn: 'Elevated Water Tank WT-01',
        type: 'tower',
        description: 'หอถังสูงคอนกรีตเสริมเหล็ก ความจุ 500 ลบ.ม. จ่ายน้ำด้วยแรงโน้มถ่วง',
        status: 'NORMAL',
        flowRate: 78.8,
        pumpState: 'STANDBY',
        pressure: 3.45,
        tankLevel: 84.6
      })
    } else if (preset === 'zone') {
      setTransform({ x: -220, y: -120, scale: 1.2 })
      onSelectObject({
        id: 'DMA_ZONE_A',
        name: `พื้นที่ให้บริการ DMA ${province.dmaCodes[0] || 'ZONE A'}`,
        nameEn: 'DMA Service Area',
        type: 'zone',
        description: 'พื้นที่ให้บริการน้ำประปา โซนพาณิชย์และชุมชนเมือง 14,200 ผู้ใช้น้ำ',
        status: isPressureDrop ? 'CRITICAL' : 'NORMAL',
        flowRate: 75.0,
        pumpState: 'ACTIVE',
        pressure: currentPressure,
        tankLevel: 84.6
      })
    } else {
      setTransform({ x: 0, y: 0, scale: 1 })
    }
  }

  // Predefined objects to click
  const intakeObject: SelectedObjectDetail = {
    id: 'RW-P01',
    name: 'ห้องสูบน้ำดิบ RW-P01',
    nameEn: 'Raw Water Intake Pump House',
    type: 'intake',
    description: 'Intake Pump House - อ่างชลประทาน -> หอเก็บน้ำ WT-01',
    status: 'NORMAL',
    flowRate: 212.8,
    pumpState: 'RUN',
    pressure: 3.9,
    tankLevel: 84.6
  }

  const pump1Object: SelectedObjectDetail = {
    id: 'PUMP_01',
    name: 'PUMP_01 (ปั๊มสูบจ่ายประธาน 1)',
    nameEn: 'PUMP_01 Main Pump',
    type: 'pump',
    description: 'ปั๊มหอยโข่งสูบจ่ายน้ำสะอาดเข้าโครงข่ายท่อประธาน',
    status: isPumpAbnormal ? 'WARNING' : 'RUN',
    flowRate: 49.2,
    pumpState: isPumpAbnormal ? 'ALERT' : 'RUN',
    pressure: currentPressure,
    tankLevel: 84.6
  }

  const pump2Object: SelectedObjectDetail = {
    id: 'PUMP_02',
    name: 'PUMP_02 (ปั๊มสูบจ่ายประธาน 2)',
    nameEn: 'PUMP_02 Main Pump',
    type: 'pump',
    description: 'ปั๊มหอยโข่งสูบจ่ายน้ำสะอาดคู่ขนาน ปรับความเร็วรอบ VFD',
    status: 'RUN',
    flowRate: 47.89,
    pumpState: 'RUN',
    pressure: currentPressure,
    tankLevel: 84.6
  }

  const pipeObject: SelectedObjectDetail = {
    id: 'PIPE_01',
    name: 'ท่อประธานส่งน้ำ PIPE_01',
    nameEn: 'Main Transmission Pipeline 01',
    type: 'pipe',
    description: 'ท่อเหล็กเหนียว ขนาด 300 มม. ส่งน้ำเข้าพื้นที่ให้บริการเทศบาล',
    status: isPressureDrop ? 'CRITICAL' : 'NORMAL',
    flowRate: 78.8,
    pumpState: 'ACTIVE',
    pressure: currentPressure,
    tankLevel: 84.6
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col space-y-3">
      {/* 1. Header & Layer Toggles Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-800">
              แผนผังระบบดิจิทัลแบบเรียลไทม์{' '}
              <span className="text-slate-400 font-normal">· Real-Time Digital Schematic</span>
            </h2>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                isPressureDrop
                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              ● PIPE_01 {currentPressure.toFixed(2)} bar · {isPressureDrop ? 'แรงดันตก' : 'ปกติ'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            ติดตามโครงข่าย ซูมและเลื่อนแผนผัง เลือกอุปกรณ์เพื่อดูข้อมูลสด และตรวจสอบผลกระทบจากแรงดันตก
          </p>
        </div>

        {/* Layer Switches */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium text-slate-600">
            <span className="px-2 text-[10px] text-slate-400 font-semibold">ชั้นข้อมูลแผนผัง:</span>

            <button
              onClick={() => setLayers(l => ({ ...l, network: !l.network }))}
              className={`px-2.5 py-1 rounded-lg text-xs transition ${
                layers.network
                  ? 'bg-white text-blue-600 shadow-xs font-semibold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              โครงข่าย
            </button>

            <button
              onClick={() => setLayers(l => ({ ...l, sensors: !l.sensors }))}
              className={`px-2.5 py-1 rounded-lg text-xs transition ${
                layers.sensors
                  ? 'bg-white text-blue-600 shadow-xs font-semibold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              เซนเซอร์
            </button>

            <button
              onClick={() => setLayers(l => ({ ...l, buildings: !l.buildings }))}
              className={`px-2.5 py-1 rounded-lg text-xs transition ${
                layers.buildings
                  ? 'bg-white text-blue-600 shadow-xs font-semibold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              อาคาร
            </button>

            <button
              onClick={() => setLayers(l => ({ ...l, dmaZone: !l.dmaZone }))}
              className={`px-2.5 py-1 rounded-lg text-xs transition ${
                layers.dmaZone
                  ? 'bg-white text-blue-600 shadow-xs font-semibold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              พื้นที่บริการ
            </button>
          </div>

          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>ข้อมูลสด</span>
          </span>
        </div>
      </div>

      {/* Sub-header Context / Back to Thailand link */}
      <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
        <div className="flex items-center gap-2">
          <button
            onClick={onBackToThailand}
            className="text-blue-600 hover:text-blue-700 font-semibold underline underline-offset-2 flex items-center gap-1"
          >
            ← เลือกจังหวัดอื่น (ภาพรวมประเทศไทย)
          </button>
          <span>|</span>
          <span>
            บริบทแผนที่จริง: โซนเทศบาล ({province.nameTh}) - ถนน 1,420 เส้น · อาคาร 1,051 หลัง
          </span>
          <span>|</span>
          <span>แนวท่อ: ระบบเชื่อมโยง Telemetry กปภ.</span>
        </div>
        <span className="text-slate-400">© OpenStreetMap · PWA GIS Digital Twin</span>
      </div>

      {/* 2. Interactive 3D / Isometric Canvas Container */}
      <div
        className="relative w-full h-[540px] bg-[#d9e2ec] rounded-2xl overflow-hidden border border-slate-300 shadow-inner select-none cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {/* Navigation / Instruction Floating Pill (Top Left) */}
        <div className="absolute top-3 left-3 z-20 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 text-[11px] text-slate-300 shadow-md flex items-center gap-3">
          <span>ลากซ้าย เลื่อนแผนที่</span>
          <span className="text-slate-600">|</span>
          <span>ลากขวา หมุน</span>
          <span className="text-slate-600">|</span>
          <span>Scroll ซูม</span>
          <span className="text-slate-600">|</span>
          <span className="text-sky-400 font-medium">คลิก ดูข้อมูลอุปกรณ์</span>
        </div>

        {/* Floating Zoom & Compass Controls (Top Right beside card) */}
        <div className="absolute top-3 right-72 z-20 flex flex-col gap-1.5 bg-white/90 backdrop-blur-md p-1.5 rounded-xl border border-slate-200 shadow-md">
          <button
            onClick={() => handleZoom(0.2)}
            title="Zoom In"
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-700"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleZoom(-0.2)}
            title="Zoom Out"
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-700"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetCamera}
            title="Reset Camera"
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-700"
          >
            <Compass className="w-4 h-4" />
          </button>
        </div>

        {/* 3. Floating Right Card: Supply & Demand with ML Forecast */}
        <div className="absolute top-3 right-3 z-20">
          <SupplyDemandCard
            provinceName={province.nameTh}
            isPressureDrop={isPressureDrop}
            isPumpAbnormal={isPumpAbnormal}
          />
        </div>

        {/* 4. Canvas Viewport (Transformed SVG Graphic Matching User's Image) */}
        <div
          className="w-full h-full flex items-center justify-center transition-transform duration-100 ease-out"
          style={{
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`
          }}
        >
          <svg
            viewBox="0 0 1000 600"
            className="w-[1000px] h-[600px] select-none"
            style={{ filter: 'drop-shadow(0 15px 25px rgba(0,0,0,0.15))' }}
          >
            <defs>
              {/* Reservoir Gradient */}
              <linearGradient id="reservoirWater" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="60%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#0369a1" />
              </linearGradient>

              {/* Solar Panel Pattern */}
              <pattern id="solarGrid" width="16" height="10" patternUnits="userSpaceOnUse">
                <rect width="15" height="9" fill="#1e293b" stroke="#38bdf8" strokeWidth="0.7" />
              </pattern>

              {/* Water Flow Animation */}
              <linearGradient id="pipeFlow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0ea5e9" />
                <stop offset="50%" stopColor="#67e8f9" />
                <stop offset="100%" stopColor="#0ea5e9" />
              </linearGradient>
            </defs>

            {/* Base Ground / City Terrain Surface */}
            <path
              d="M 50 180 L 500 40 L 950 180 L 500 560 Z"
              fill="#cdd7e1"
              stroke="#94a3b8"
              strokeWidth="2"
            />

            {/* Isometric Road Network */}
            <path
              d="M 120 220 L 520 80 L 880 220 L 480 500 Z"
              fill="#b0bec5"
              stroke="#90a4ae"
              strokeWidth="24"
              strokeLinejoin="round"
            />
            <path
              d="M 280 160 L 680 320"
              stroke="#b0bec5"
              strokeWidth="18"
              strokeLinecap="round"
            />
            <path
              d="M 400 380 L 780 230"
              stroke="#b0bec5"
              strokeWidth="18"
              strokeLinecap="round"
            />

            {/* Buildings Layer (Town Blocks) */}
            {layers.buildings && (
              <g id="buildings-group" opacity="0.95">
                {/* District A Buildings */}
                <path d="M 240 180 L 270 170 L 290 185 L 260 195 Z" fill="#94a3b8" />
                <path d="M 240 180 L 260 195 L 260 215 L 240 200 Z" fill="#64748b" />
                <path d="M 260 195 L 290 185 L 290 205 L 260 215 Z" fill="#475569" />

                <path d="M 310 150 L 340 140 L 360 155 L 330 165 Z" fill="#cbd5e1" />
                <path d="M 310 150 L 330 165 L 330 185 L 310 170 Z" fill="#94a3b8" />
                <path d="M 330 165 L 360 155 L 360 175 L 330 185 Z" fill="#64748b" />

                <path d="M 370 130 L 400 120 L 420 135 L 390 145 Z" fill="#94a3b8" />
                <path d="M 370 130 L 390 145 L 390 165 L 370 150 Z" fill="#64748b" />
                <path d="M 390 145 L 420 135 L 420 155 L 390 165 Z" fill="#475569" />

                {/* District B Commercial Buildings */}
                <path d="M 680 170 L 720 155 L 750 175 L 710 190 Z" fill="#cbd5e1" />
                <path d="M 680 170 L 710 190 L 710 220 L 680 200 Z" fill="#94a3b8" />
                <path d="M 710 190 L 750 175 L 750 205 L 710 220 Z" fill="#64748b" />

                <path d="M 740 200 L 770 190 L 790 205 L 760 215 Z" fill="#94a3b8" />
                <path d="M 740 200 L 760 215 L 760 235 L 740 220 Z" fill="#64748b" />
                <path d="M 760 215 L 790 205 L 790 225 L 760 235 Z" fill="#475569" />
              </g>
            )}

            {/* DMA Zone A Area Boundary (Translucent Polygon) */}
            {layers.dmaZone && (
              <g
                id="dma-zone-polygon"
                onClick={() =>
                  onSelectObject({
                    id: 'DMA_ZONE_A',
                    name: `พื้นที่ให้บริการ DMA ${province.dmaCodes[0] || 'ZONE A'}`,
                    nameEn: 'DMA Service Area',
                    type: 'zone',
                    description: 'พื้นที่ให้บริการจ่ายน้ำประปา โซนเทศบาลนคร 14,200 รายการผู้ใช้น้ำ',
                    status: isPressureDrop ? 'CRITICAL' : 'NORMAL',
                    flowRate: 75.0,
                    pumpState: 'ACTIVE',
                    pressure: currentPressure,
                    tankLevel: 84.6
                  })
                }
                className="cursor-pointer"
              >
                <path
                  d="M 600 130 L 760 130 L 850 200 L 740 270 L 590 200 Z"
                  fill="#10b981"
                  fillOpacity="0.22"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeDasharray="6 3"
                />
                {/* Zone Callout Tag */}
                <rect x="660" y="145" width="130" height="24" rx="6" fill="#14532d" />
                <text x="725" y="161" fill="#86efac" fontSize="10" fontWeight="bold" textAnchor="middle">
                  พื้นที่ให้บริการ DMA ZONE A
                </text>
              </g>
            )}

            {/* 5. Large Reservoir / Raw Water Lagoon (อ่างชลประทาน) */}
            <g
              id="reservoir-lagoon"
              onClick={() => onSelectObject(intakeObject)}
              className="cursor-pointer group"
            >
              {/* Shoreline Border */}
              <path
                d="M 330 460 C 220 420, 240 330, 360 300 C 480 270, 720 300, 780 400 C 820 470, 680 540, 520 540 C 400 540, 380 480, 330 460 Z"
                fill="#0d9488"
                stroke="#0f766e"
                strokeWidth="8"
              />
              {/* Water Surface */}
              <path
                d="M 335 455 C 230 415, 250 335, 365 305 C 480 275, 715 305, 775 395 C 815 465, 675 535, 520 535 C 405 535, 385 475, 335 455 Z"
                fill="url(#reservoirWater)"
                stroke="#38bdf8"
                strokeWidth="2"
              />

              {/* Floating Solar Panel Array (ทุ่นโซลาร์เซลล์ลอยน้ำ) */}
              <g id="floating-solar-farm">
                <rect
                  x="480"
                  y="450"
                  width="70"
                  height="45"
                  rx="4"
                  fill="url(#solarGrid)"
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                  transform="skewX(-15)"
                />
              </g>

              {/* Reservoir Label */}
              <text x="560" y="525" fill="#e0f2fe" fontSize="11" fontWeight="bold" textAnchor="middle">
                อ่างเก็บน้ำดิบชลประทาน (Raw Water Intake)
              </text>
            </g>

            {/* 6. Raw Water Intake Pump Station (ห้องสูบน้ำดิบ RW-P01) */}
            <g
              id="intake-pump-station"
              onClick={() => onSelectObject(intakeObject)}
              className="cursor-pointer"
            >
              {/* Intake Platform Building */}
              <rect x="360" y="325" width="50" height="35" rx="5" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
              <text x="385" y="347" fill="#38bdf8" fontSize="9" fontWeight="bold" textAnchor="middle">
                RW-P01
              </text>
            </g>

            {/* 7. Transmission Pipeline Network (ท่อส่งน้ำประปาเชื่อมต่อ) */}
            {layers.network && (
              <g id="pipe-network" onClick={() => onSelectObject(pipeObject)} className="cursor-pointer">
                {/* Pipeline from Intake to Water Tower */}
                <path
                  d="M 390 325 L 340 230 L 480 180"
                  fill="none"
                  stroke={isPressureDrop ? '#f43f5e' : '#0284c7'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Flow Animation Overlay */}
                <path
                  d="M 390 325 L 340 230 L 480 180"
                  fill="none"
                  stroke="#7dd3fc"
                  strokeWidth="4"
                  strokeDasharray="10 14"
                  className="animate-pulse"
                />

                {/* Pipeline from Tower to Pump Station & Town */}
                <path
                  d="M 480 180 L 560 210 L 670 190"
                  fill="none"
                  stroke={isPressureDrop ? '#f43f5e' : '#0284c7'}
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Pressure & Flow Badge on Pipe */}
                <g transform="translate(320, 205)">
                  <rect x="0" y="0" width="175" height="26" rx="6" fill="#0f172a" stroke={isPressureDrop ? '#f43f5e' : '#38bdf8'} strokeWidth="1.5" />
                  <text x="10" y="17" fill="#f8fafc" fontSize="10" fontWeight="bold">
                    แรงดันส่ง {currentPressure.toFixed(2)} bar · 78.8 m³/h
                  </text>
                </g>

                {/* Burst / Leakage Alert Indicator if Pressure Drops */}
                {isPressureDrop && (
                  <g transform="translate(420, 160)" className="animate-bounce">
                    <circle cx="15" cy="15" r="14" fill="#f43f5e" />
                    <text x="15" y="20" fill="#ffffff" fontSize="14" fontWeight="bold" textAnchor="middle">
                      !
                    </text>
                    <rect x="35" y="3" width="140" height="24" rx="5" fill="#881337" stroke="#f43f5e" />
                    <text x="42" y="19" fill="#fecdd3" fontSize="9" fontWeight="bold">
                      จุดแจ้งซ่อม OCS: ท่อแตกรั่ว
                    </text>
                  </g>
                )}
              </g>
            )}

            {/* 8. Water Tower (หอเก็บน้ำ WT-01) */}
            <g
              id="water-tower"
              onClick={() =>
                onSelectObject({
                  id: 'WT-01',
                  name: 'หอเก็บน้ำ WT-01 LEVEL SENSOR',
                  nameEn: 'Elevated Tank WT-01',
                  type: 'tower',
                  description: 'หอถังสูงจ่ายน้ำแรงดันคงที่ 500 ลบ.ม. ติดตั้ง Ultrasonic Level Sensor',
                  status: 'NORMAL',
                  flowRate: 78.8,
                  pumpState: 'ACTIVE',
                  pressure: 3.45,
                  tankLevel: 84.6
                })
              }
              className="cursor-pointer"
            >
              {/* Pillars */}
              <line x1="335" y1="230" x2="335" y2="190" stroke="#475569" strokeWidth="4" />
              <line x1="348" y1="230" x2="348" y2="190" stroke="#475569" strokeWidth="4" />
              {/* Cylinder Tank */}
              <ellipse cx="342" cy="190" rx="16" ry="7" fill="#0284c7" />
              <rect x="326" y="175" width="32" height="15" fill="#38bdf8" />
              <ellipse cx="342" cy="175" rx="16" ry="7" fill="#bae6fd" />

              {/* Tower Callout Tag */}
              <g transform="translate(265, 140)">
                <rect x="0" y="0" width="150" height="26" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />
                <text x="75" y="17" fill="#e0f2fe" fontSize="9.5" fontWeight="bold" textAnchor="middle">
                  หอเก็บน้ำ WT-01 LEVEL SENSOR
                </text>
              </g>
            </g>

            {/* 9. Main Pump Station (PUMP_01 & PUMP_02) */}
            <g id="pump-station-assets">
              {/* Pump House Building */}
              <path
                d="M 530 230 L 610 195 L 650 215 L 570 250 Z"
                fill="#334155"
                stroke="#1e293b"
                strokeWidth="1.5"
              />

              {/* PUMP_01 Marker & Callout */}
              <g
                id="pump-01-marker"
                onClick={() => onSelectObject(pump1Object)}
                className="cursor-pointer"
                transform="translate(545, 190)"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="8"
                  fill={isPumpAbnormal ? '#f43f5e' : '#10b981'}
                  stroke="#ffffff"
                  strokeWidth="2"
                />
                {/* Callout */}
                <rect x="30" y="0" width="165" height="26" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />
                <text x="38" y="17" fill="#f8fafc" fontSize="9.5" fontWeight="bold">
                  PUMP_01 · {isPumpAbnormal ? '62.0 health (PTTF 48h)' : '88.1 health · 257h PTTF'}
                </text>
              </g>

              {/* PUMP_02 Marker & Callout */}
              <g
                id="pump-02-marker"
                onClick={() => onSelectObject(pump2Object)}
                className="cursor-pointer"
                transform="translate(570, 245)"
              >
                <circle cx="12" cy="12" r="8" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                {/* Callout */}
                <rect x="30" y="0" width="165" height="26" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />
                <text x="38" y="17" fill="#f8fafc" fontSize="9.5" fontWeight="bold">
                  PUMP_02 · 87.7 health · 256h PTTF
                </text>
              </g>

              {/* Power Meters (PM_01 & PM_02) */}
              {layers.sensors && (
                <g id="power-meters">
                  {/* Power Meter 01 */}
                  <g transform="translate(355, 260)" className="cursor-pointer">
                    <rect x="0" y="0" width="160" height="24" rx="6" fill="#0f172a" stroke="#64748b" strokeWidth="1" />
                    <text x="8" y="16" fill="#94a3b8" fontSize="9">
                      Power Meter · PM_01: 381.8 V · 41.4 kW
                    </text>
                  </g>
                  {/* Power Meter 02 */}
                  <g transform="translate(510, 280)" className="cursor-pointer">
                    <rect x="0" y="0" width="160" height="24" rx="6" fill="#0f172a" stroke="#64748b" strokeWidth="1" />
                    <text x="8" y="16" fill="#94a3b8" fontSize="9">
                      Power Meter · PM_02: 381.8 V · 40.3 kW
                    </text>
                  </g>
                </g>
              )}
            </g>
          </svg>
        </div>

        {/* 5. Bottom Floating Camera Presets Bar */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-slate-700 shadow-xl flex items-center gap-1.5 text-xs text-slate-300">
          <div className="flex items-center gap-1 mr-2 text-[11px] text-slate-400 font-semibold">
            <Camera className="w-3.5 h-3.5 text-sky-400" />
            <span>โฟกัสกล้อง:</span>
          </div>

          <button
            onClick={() => applyCameraPreset('pump')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
              cameraFocus === 'pump'
                ? 'bg-sky-500 text-slate-950 font-bold shadow-xs'
                : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            สถานีสูบน้ำ
          </button>

          <button
            onClick={() => applyCameraPreset('tower')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
              cameraFocus === 'tower'
                ? 'bg-sky-500 text-slate-950 font-bold shadow-xs'
                : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            หอเก็บน้ำ
          </button>

          <button
            onClick={() => applyCameraPreset('zone')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
              cameraFocus === 'zone'
                ? 'bg-sky-500 text-slate-950 font-bold shadow-xs'
                : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            พื้นที่บริการ
          </button>

          <button
            onClick={() => applyCameraPreset('street')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
              cameraFocus === 'street'
                ? 'bg-sky-500 text-slate-950 font-bold shadow-xs'
                : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            เดินชมเมือง
          </button>

          <button
            onClick={() => applyCameraPreset('top')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
              cameraFocus === 'top'
                ? 'bg-sky-500 text-slate-950 font-bold shadow-xs'
                : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            มุมมองท็อป
          </button>

          <button
            onClick={() => applyCameraPreset('3d')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
              cameraFocus === '3d'
                ? 'bg-sky-500 text-slate-950 font-bold shadow-xs'
                : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            ภาพรวม 3D
          </button>
        </div>
      </div>
    </div>
  )
}
