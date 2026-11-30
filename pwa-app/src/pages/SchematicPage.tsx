import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ThailandGISMap,
  PROVINCES_MAP,
  ACTIVE_PILOT_PROVINCES,
  ProvinceData
} from '@/components/schematic/ThailandGISMap'
import { DemoControls } from '@/components/schematic/DemoControls'
import { ProvinceGISMap } from '@/components/schematic/ProvinceGISMap'
import { DigitalTwinCanvas } from '@/components/schematic/DigitalTwinCanvas'
import {
  SelectedObjectCard,
  SelectedObjectDetail
} from '@/components/schematic/SelectedObjectCard'
import { RealtimeTelemetryChart } from '@/components/schematic/RealtimeTelemetryChart'
import { api } from '@/services/api'
import { DMAZone, PipeAsset, LeakageIncident } from '@/types'
import { Map, ChevronRight, Box, Compass } from 'lucide-react'

export const SchematicPage: React.FC = () => {
  const { provinceId } = useParams<{ provinceId?: string }>()
  const navigate = useNavigate()

  // Province sub-view mode: 'gis' (Real GIS map: roads, rivers, mountains, boundary) vs 'twin' (3D isometric process)
  const [provinceDisplayMode, setProvinceDisplayMode] = useState<'gis' | 'twin'>('gis')

  // Find province from route param or fallback to first pilot province
  const matchedProvince = provinceId
    ? PROVINCES_MAP.find(
        p =>
          p.id.toLowerCase() === provinceId.toLowerCase() ||
          p.code === provinceId ||
          p.nameEn.toLowerCase() === provinceId.toLowerCase()
      )
    : null

  const selectedProvince = matchedProvince || ACTIVE_PILOT_PROVINCES[0]
  const viewMode = provinceId ? 'schematic' : 'map'

  // Demo Controls state
  const [isNetworkDown, setIsNetworkDown] = useState(false)
  const [isPumpAbnormal, setIsPumpAbnormal] = useState(false)
  const [isPressureDrop, setIsPressureDrop] = useState(false)
  const [isAlarmSoundOn, setIsAlarmSoundOn] = useState(true)
  const [isLoading, setIsLoading] = useState(false)

  // Live telemetry pressure (3.17 bar normally, drops to 1.82 bar if pressure drop triggered)
  const currentPressure = isPressureDrop ? 1.82 : 3.17

  // Selected Object Detail
  const [selectedObject, setSelectedObject] = useState<SelectedObjectDetail>({
    id: 'RW-P01',
    name: `ห้องสูบน้ำดิบ RW-P01 (${selectedProvince.nameTh})`,
    nameEn: 'Raw Water Intake Pump House',
    type: 'intake',
    description: `Intake Pump House - อ่างชลประทาน -> หอเก็บน้ำ WT-01 (${selectedProvince.nameTh})`,
    status: 'NORMAL',
    flowRate: 212.8,
    pumpState: 'RUN',
    pressure: 3.9,
    tankLevel: 84.6
  })

  // Synchronize selected object when province changes
  useEffect(() => {
    setSelectedObject({
      id: 'RW-P01',
      name: `ห้องสูบน้ำดิบ RW-P01 (${selectedProvince.nameTh})`,
      nameEn: 'Raw Water Intake Pump House',
      type: 'intake',
      description: `Intake Pump House - อ่างชลประทาน -> หอเก็บน้ำ WT-01 (${selectedProvince.nameTh})`,
      status: 'NORMAL',
      flowRate: 212.8,
      pumpState: 'RUN',
      pressure: 3.9,
      tankLevel: 84.6
    })
  }, [selectedProvince.code, selectedProvince.nameTh])

  // Data loaded from Go API database
  const [dmaZones, setDmaZones] = useState<DMAZone[]>([])
  const [pipeAssets, setPipeAssets] = useState<PipeAsset[]>([])
  const [incidents, setIncidents] = useState<LeakageIncident[]>([])

  // Load real data from Go API
  const loadDatabaseData = async () => {
    setIsLoading(true)
    try {
      const [zoneRes, pipeRes, incidentRes] = await Promise.allSettled([
        api.getDMAZones(),
        api.getPipeAssets(),
        api.getLeakageIncidents()
      ])

      if (zoneRes.status === 'fulfilled' && zoneRes.value.data) {
        const data = Array.isArray(zoneRes.value.data)
          ? zoneRes.value.data
          : zoneRes.value.data.data || []
        setDmaZones(data)
      }
      if (pipeRes.status === 'fulfilled' && pipeRes.value.data) {
        const data = Array.isArray(pipeRes.value.data)
          ? pipeRes.value.data
          : pipeRes.value.data.data || []
        setPipeAssets(data)
      }
      if (incidentRes.status === 'fulfilled' && incidentRes.value.data) {
        const data = Array.isArray(incidentRes.value.data)
          ? incidentRes.value.data
          : incidentRes.value.data.data || []
        setIncidents(data)
      }
    } catch (err) {
      console.warn('[SchematicPage] Database API fetch notice:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadDatabaseData()
  }, [])

  // Handle Province Selection from Thailand GIS Map
  const handleSelectProvince = (province: ProvinceData) => {
    if (!province.hasData) return
    navigate(`/gis/${province.id}`)
  }

  // Demo Control Handlers
  const handleInjectWrongId = () => {
    alert('Inject UNKNOWN_42: ส่ง Event ที่มี Asset ID ผิดพลาดเข้าสู่ระบบ เพื่อตรวจสอบการดักจับข้อความใน Dead Letter Queue (DLQ)')
  }

  return (
    <div className="space-y-4">
      {/* 1. Route Navigation & Province Switcher Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 px-5 py-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={() => navigate('/gis')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold transition ${
              viewMode === 'map'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>แผนที่ประเทศไทย (10 เขต กปภ. & GIS)</span>
          </button>

          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />

          {/* Active Pilot Provinces Fast Switcher */}
          <div className="flex items-center gap-1.5">
            {ACTIVE_PILOT_PROVINCES.map(prov => {
              const isActive = viewMode === 'schematic' && selectedProvince.code === prov.code
              return (
                <button
                  key={prov.code}
                  onClick={() => navigate(`/gis/${prov.id}`)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    isActive
                      ? 'bg-sky-500 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {prov.nameTh}
                </button>
              )
            })}
          </div>
        </div>

        {/* Current Location Badge */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>เส้นทาง Route:</span>
          <span className="font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-lg">
            {viewMode === 'map' ? '/gis' : `/gis/${selectedProvince.id}`}
          </span>
        </div>
      </div>

      {/* 2. Main View Mode: Map (Thailand 77 Provinces) vs Schematic (Province Digital Twin) */}
      {viewMode === 'map' ? (
        <ThailandGISMap
          selectedProvince={selectedProvince}
          onSelectProvince={handleSelectProvince}
          dmaZones={dmaZones}
          pipeAssets={pipeAssets}
          incidents={incidents}
        />
      ) : (
        <div className="space-y-4">
          {/* View Switcher: Real GIS Terrain Map vs 3D Isometric Process Twin */}
          <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200/90 px-5 py-2.5 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700">รูปแบบการแสดงผล:</span>
              <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600">
                <button
                  onClick={() => setProvinceDisplayMode('gis')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                    provinceDisplayMode === 'gis'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'hover:text-slate-900 text-slate-600'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>แผนที่ภูมิศาสตร์จริง (ถนน แม่น้ำ ภูเขา & ขอบเขตจังหวัด)</span>
                </button>
                <button
                  onClick={() => setProvinceDisplayMode('twin')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                    provinceDisplayMode === 'twin'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'hover:text-slate-900 text-slate-600'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>ผังกระบวนการผลิต 3D (Digital Twin Process)</span>
                </button>
              </div>
            </div>

            <span className="text-[11px] text-slate-500 font-medium">
              กำลังแสดงข้อมูล จ.{selectedProvince.nameTh}
            </span>
          </div>

          {/* Demo Controls Bar */}
          <DemoControls
            onLoadNow={loadDatabaseData}
            onToggleNetwork={() => setIsNetworkDown(prev => !prev)}
            isNetworkDown={isNetworkDown}
            onTogglePumpAbnormal={() => setIsPumpAbnormal(prev => !prev)}
            isPumpAbnormal={isPumpAbnormal}
            onTogglePressureDrop={() => setIsPressureDrop(prev => !prev)}
            isPressureDrop={isPressureDrop}
            onInjectWrongId={handleInjectWrongId}
            onToggleAlarmSound={() => setIsAlarmSoundOn(prev => !prev)}
            isAlarmSoundOn={isAlarmSoundOn}
            isLoading={isLoading}
          />

          {/* Render Active View: Real Province GIS Map vs 3D Digital Twin */}
          {provinceDisplayMode === 'gis' ? (
            <ProvinceGISMap
              province={selectedProvince}
              selectedObject={selectedObject}
              onSelectObject={setSelectedObject}
              isPumpAbnormal={isPumpAbnormal}
              isPressureDrop={isPressureDrop}
              currentPressure={currentPressure}
              onBackToThailand={() => navigate('/gis')}
            />
          ) : (
            <DigitalTwinCanvas
              province={selectedProvince}
              selectedObject={selectedObject}
              onSelectObject={setSelectedObject}
              isPumpAbnormal={isPumpAbnormal}
              isPressureDrop={isPressureDrop}
              currentPressure={currentPressure}
              onBackToThailand={() => navigate('/gis')}
            />
          )}

          {/* Selected Object Detail Card */}
          <SelectedObjectCard object={selectedObject} />

          {/* Real-time Telemetry Trend Charts (Pressure & Flow Rate) */}
          <RealtimeTelemetryChart
            selectedObject={selectedObject}
            isPressureDrop={isPressureDrop}
            isPumpAbnormal={isPumpAbnormal}
            currentPressure={currentPressure}
          />
        </div>
      )}
    </div>
  )
}
