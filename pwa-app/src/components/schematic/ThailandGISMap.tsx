import React, { useEffect, useRef, useState } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import {
  ArrowRight,
  Layers,
  Droplets,
  ZoomIn,
  ZoomOut,
  Compass,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  X,
  ExternalLink,
  ChevronRight
} from 'lucide-react'
import { DMAZone, PipeAsset, LeakageIncident } from '@/types'
import provincesGeoData from '@/data/thailandProvincesPaths.json'

export interface ProvinceData {
  id: string
  code: string
  nameTh: string
  nameEn: string
  region: string
  thaiRegion?: string
  center: { x: number; y: number }
  dmaCount: number
  pipeCount: number
  nrwRatio: number
  inflow: number
  status: 'NORMAL' | 'WARNING' | 'CRITICAL'
  svgPath: string
  dmaCodes: string[]
  hasData: boolean
  pwaRegionId?: number
  pwaRegionCode?: string
  pwaRegionTitle?: string
  pwaRegionName?: string
  pwaRegionColor?: string
  isPwa?: boolean
}

export interface PWARegionData {
  id: number
  code: string
  title: string
  name: string
  color: string
  provinces: string[]
  provinceCount: number
  center: [number, number] // [lng, lat]
  bbox: [number, number, number, number] // [minLng, minLat, maxLng, maxLat]
  status: 'NORMAL' | 'WARNING' | 'CRITICAL'
  inflow: number
  nrwRatio: number
  dmaCount: number
  pipeCount: number
  incidentCount: number
}

// 10 PWA Regions as requested
export const PWA_REGIONS_CONFIG: PWARegionData[] = [
  {
    id: 1,
    code: 'REG-01',
    title: 'กปภ.เขต 1',
    name: 'ภาคตะวันออก',
    color: '#06b6d4', // Cyan
    provinces: ['ชลบุรี', 'ระยอง', 'จันทบุรี', 'ตราด', 'ฉะเชิงเทรา', 'ปราจีนบุรี', 'สระแก้ว'],
    provinceCount: 7,
    center: [101.8494, 13.0952],
    bbox: [100.65, 11.56, 102.94, 14.46],
    status: 'NORMAL',
    inflow: 48500,
    nrwRatio: 22.4,
    dmaCount: 28,
    pipeCount: 45,
    incidentCount: 14
  },
  {
    id: 2,
    code: 'REG-02',
    title: 'กปภ.เขต 2',
    name: 'ภาคกลางตอนบน',
    color: '#6366f1', // Indigo
    provinces: ['สระบุรี', 'พระนครศรีอยุธยา', 'ลพบุรี', 'สิงห์บุรี', 'อ่างทอง', 'ชัยนาท', 'นครนายก', 'ปทุมธานี'],
    provinceCount: 8,
    center: [100.7194, 14.7739],
    bbox: [99.72, 13.92, 101.51, 15.76],
    status: 'NORMAL',
    inflow: 52100,
    nrwRatio: 19.8,
    dmaCount: 32,
    pipeCount: 51,
    incidentCount: 18
  },
  {
    id: 3,
    code: 'REG-03',
    title: 'กปภ.เขต 3',
    name: 'ภาคตะวันตก',
    color: '#8b5cf6', // Violet
    provinces: ['ราชบุรี', 'นครปฐม', 'กาญจนบุรี', 'สุพรรณบุรี', 'สมุทรสาคร', 'สมุทรสงคราม', 'เพชรบุรี', 'ประจวบคีรีขันธ์'],
    provinceCount: 8,
    center: [99.573, 13.6214],
    bbox: [98.18, 10.95, 100.42, 15.66],
    status: 'CRITICAL',
    inflow: 64800,
    nrwRatio: 25.1,
    dmaCount: 42,
    pipeCount: 68,
    incidentCount: 32
  },
  {
    id: 4,
    code: 'REG-04',
    title: 'กปภ.เขต 4',
    name: 'ภาคใต้ตอนบน',
    color: '#10b981', // Emerald
    provinces: ['สุราษฎร์ธานี', 'ชุมพร', 'ระนอง', 'พังงา', 'ภูเก็ต', 'กระบี่', 'นครศรีธรรมราช'],
    provinceCount: 7,
    center: [98.9694, 8.9975],
    bbox: [97.63, 7.47, 100.34, 11.03],
    status: 'NORMAL',
    inflow: 39200,
    nrwRatio: 21.6,
    dmaCount: 26,
    pipeCount: 39,
    incidentCount: 16
  },
  {
    id: 5,
    code: 'REG-05',
    title: 'กปภ.เขต 5',
    name: 'ภาคใต้ตอนล่าง',
    color: '#f59e0b', // Amber
    provinces: ['สงขลา', 'ตรัง', 'พัทลุง', 'สตูล', 'ปัตตานี', 'ยะลา', 'นราธิวาส'],
    provinceCount: 7,
    center: [100.4761, 6.7908],
    bbox: [99.05, 5.61, 102.09, 8.01],
    status: 'WARNING',
    inflow: 36400,
    nrwRatio: 18.2,
    dmaCount: 24,
    pipeCount: 34,
    incidentCount: 12
  },
  {
    id: 6,
    code: 'REG-06',
    title: 'กปภ.เขต 6',
    name: 'ภาคตะวันออกเฉียงเหนือตอนกลาง',
    color: '#ec4899', // Pink
    provinces: ['ขอนแก่น', 'มหาสารคาม', 'ร้อยเอ็ด', 'กาฬสินธุ์', 'ชัยภูมิ'],
    provinceCount: 5,
    center: [102.9537, 16.2378],
    bbox: [101.32, 15.33, 104.35, 17.1],
    status: 'NORMAL',
    inflow: 33600,
    nrwRatio: 17.5,
    dmaCount: 21,
    pipeCount: 30,
    incidentCount: 9
  },
  {
    id: 7,
    code: 'REG-07',
    title: 'กปภ.เขต 7',
    name: 'ภาคตะวันออกเฉียงเหนือตอนบน',
    color: '#3b82f6', // Blue
    provinces: ['อุดรธานี', 'หนองคาย', 'บึงกาฬ', 'เลย', 'หนองบัวลำภู', 'สกลนคร', 'นครพนม', 'มุกดาหาร'],
    provinceCount: 8,
    center: [103.0987, 17.4563],
    bbox: [100.83, 16.19, 104.98, 18.45],
    status: 'NORMAL',
    inflow: 31800,
    nrwRatio: 16.9,
    dmaCount: 22,
    pipeCount: 32,
    incidentCount: 11
  },
  {
    id: 8,
    code: 'REG-08',
    title: 'กปภ.เขต 8',
    name: 'ภาคตะวันออกเฉียงเหนือตอนล่าง',
    color: '#ef4444', // Red
    provinces: ['นครราชสีมา', 'บุรีรัมย์', 'สุรินทร์', 'ศรีสะเกษ', 'อุบลราชธานี', 'ยโสธร', 'อำนาจเจริญ'],
    provinceCount: 7,
    center: [103.7341, 15.1858],
    bbox: [101.18, 14.12, 105.64, 16.35],
    status: 'NORMAL',
    inflow: 44200,
    nrwRatio: 23.8,
    dmaCount: 29,
    pipeCount: 42,
    incidentCount: 19
  },
  {
    id: 9,
    code: 'REG-09',
    title: 'กปภ.เขต 9',
    name: 'ภาคเหนือตอนบน',
    color: '#14b8a6', // Teal
    provinces: ['เชียงใหม่', 'ลำพูน', 'ลำปาง', 'แม่ฮ่องสอน', 'เชียงราย', 'พะเยา', 'แพร่', 'น่าน'],
    provinceCount: 8,
    center: [99.3073, 18.7301],
    bbox: [97.34, 17.21, 101.36, 20.46],
    status: 'NORMAL',
    inflow: 41500,
    nrwRatio: 19.1,
    dmaCount: 27,
    pipeCount: 38,
    incidentCount: 15
  },
  {
    id: 10,
    code: 'REG-10',
    title: 'กปภ.เขต 10',
    name: 'ภาคเหนือตอนล่าง',
    color: '#84cc16', // Lime
    provinces: ['นครสวรรค์', 'อุทัยธานี', 'กำแพงเพชร', 'ตาก', 'สุโขทัย', 'พิษณุโลก', 'พิจิตร', 'เพชรบูรณ์', 'อุตรดิตถ์'],
    provinceCount: 9,
    center: [99.8832, 16.5947],
    bbox: [97.74, 14.94, 101.8, 18.38],
    status: 'NORMAL',
    inflow: 37900,
    nrwRatio: 20.3,
    dmaCount: 25,
    pipeCount: 36,
    incidentCount: 13
  }
]

export const PROVINCES_MAP: ProvinceData[] = provincesGeoData as ProvinceData[]
export const ACTIVE_PILOT_PROVINCES = PROVINCES_MAP.filter(p => p.hasData)

interface ThailandGISMapProps {
  onSelectProvince: (province: ProvinceData) => void
  selectedProvince: ProvinceData
  dmaZones?: DMAZone[]
  pipeAssets?: PipeAsset[]
  incidents?: LeakageIncident[]
}

export const ThailandGISMap: React.FC<ThailandGISMapProps> = ({
  onSelectProvince,
  selectedProvince: _selectedProvince,
  dmaZones = [],
  pipeAssets = [],
  incidents = []
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const pilotMarkersRef = useRef<maplibregl.Marker[]>([])
  const regionMarkersRef = useRef<maplibregl.Marker[]>([])

  // Basemap style switcher: 'terrain' | 'streets' | 'satellite' | 'dark'
  const [basemapStyle, setBasemapStyle] = useState<'terrain' | 'streets' | 'satellite' | 'dark'>('terrain')

  // Selected & Hovered PWA Region
  const [selectedRegionId, setSelectedRegionId] = useState<number | null>(null)
  const [hoveredRegion, setHoveredRegion] = useState<PWARegionData | null>(null)
  const [hoveredProvince, setHoveredProvince] = useState<ProvinceData | null>(null)

  // Layer toggles
  const [showRegionPolygons, setShowRegionPolygons] = useState<boolean>(true)
  const [showRegionBadges, setShowRegionBadges] = useState<boolean>(true)

  // 4 Active Pilot Provinces
  const kn = ACTIVE_PILOT_PROVINCES.find(p => p.nameTh === 'กาญจนบุรี')
  const bkk = ACTIVE_PILOT_PROVINCES.find(p => p.nameTh === 'กรุงเทพมหานคร')
  const pb = ACTIVE_PILOT_PROVINCES.find(p => p.nameTh === 'เพชรบุรี')
  const sk = ACTIVE_PILOT_PROVINCES.find(p => p.nameTh === 'สงขลา')

  // Real geographic centroids [lng, lat] for the 4 pilot provinces
  const PILOT_GEO_COORDS: Record<string, [number, number]> = {
    กาญจนบุรี: [99.5328, 14.0228],
    กรุงเทพมหานคร: [100.56, 13.763],
    เพชรบุรี: [99.9392, 13.111],
    สงขลา: [100.5954, 7.1898]
  }

  // Currently selected region object
  const activeRegion = selectedRegionId !== null
    ? PWA_REGIONS_CONFIG.find(r => r.id === selectedRegionId) || null
    : null

  // Function to fly and focus on a region
  const handleSelectRegion = (region: PWARegionData | null) => {
    if (!region) {
      setSelectedRegionId(null)
      mapRef.current?.flyTo({
        center: [101.2, 13.2],
        zoom: 5.6,
        pitch: 15,
        duration: 900
      })
      return
    }

    setSelectedRegionId(region.id)
    mapRef.current?.fitBounds(region.bbox, {
      padding: { top: 70, bottom: 60, left: 60, right: 380 },
      duration: 1000
    })
  }

  useEffect(() => {
    if (!mapContainerRef.current) return

    // Free basemap tiles
    let tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}'
    const attribution = '&copy; Esri &copy; OpenStreetMap contributors · PWA GIS 10 Regions'

    if (basemapStyle === 'streets') {
      tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}'
    } else if (basemapStyle === 'satellite') {
      tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
    } else if (basemapStyle === 'dark') {
      tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
    }

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: {
        version: 8,
        sources: {
          'base-raster': {
            type: 'raster',
            tiles: [tileUrl],
            tileSize: 256,
            attribution
          }
        },
        layers: [
          {
            id: 'base-raster-layer',
            type: 'raster',
            source: 'base-raster',
            minzoom: 0,
            maxzoom: 18
          }
        ]
      },
      center: [101.2, 13.2],
      zoom: 5.6,
      minZoom: 4.8,
      maxZoom: 16,
      pitch: 15
    })

    mapRef.current = map

    map.on('load', () => {
      // 1. Add Thailand Provinces GeoJSON Source
      map.addSource('thailand-provinces', {
        type: 'geojson',
        data: '/data/thailand-provinces.geojson'
      })

      // 2. Add 10 PWA Regions MultiPolygon Source
      map.addSource('pwa-regions', {
        type: 'geojson',
        data: '/data/pwa-regions.geojson'
      })

      // 3. Add 10 PWA Regions Dissolved Outer Boundary Source
      map.addSource('pwa-regions-borders', {
        type: 'geojson',
        data: '/data/pwa-regions-borders.geojson'
      })

      // 4. Default Dark Underlay for Thailand
      map.addLayer({
        id: 'provinces-dark-underlay',
        type: 'fill',
        source: 'thailand-provinces',
        paint: {
          'fill-color': '#090d16',
          'fill-opacity': 0.45
        }
      })

      // 5. 10 PWA Regions Fill Polygons
      map.addLayer({
        id: 'pwa-regions-fill',
        type: 'fill',
        source: 'pwa-regions',
        paint: {
          'fill-color': ['get', 'color'],
          'fill-opacity': 0.45
        }
      })

      // 6. 10 PWA Regions Dissolved Outer Borders (Thick glowing outline)
      map.addLayer({
        id: 'pwa-regions-borders-glow',
        type: 'line',
        source: 'pwa-regions-borders',
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 4.5,
          'line-opacity': 0.45,
          'line-blur': 2
        }
      })

      map.addLayer({
        id: 'pwa-regions-borders-line',
        type: 'line',
        source: 'pwa-regions-borders',
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 2.8,
          'line-opacity': 0.95
        }
      })

      // 7. Internal Province Lines (Subtle boundary lines inside each region)
      map.addLayer({
        id: 'provinces-internal-line',
        type: 'line',
        source: 'thailand-provinces',
        paint: {
          'line-color': '#ffffff',
          'line-width': 0.6,
          'line-opacity': 0.22
        }
      })

      // 8. Metropolitan Waterworks Authority (กปน. Non-PWA: Bangkok, Nonthaburi, Samut Prakan) Pattern
      map.addLayer({
        id: 'mwa-fill-overlay',
        type: 'fill',
        source: 'thailand-provinces',
        filter: ['==', ['get', 'is_pwa'], false],
        paint: {
          'fill-color': '#475569',
          'fill-opacity': 0.55
        }
      })

      // 9. Active Pilot Provinces Outer Highlight (Kanchanaburi, Songkhla, Phetchaburi, Bangkok)
      map.addLayer({
        id: 'pilot-provinces-line',
        type: 'line',
        source: 'thailand-provinces',
        filter: [
          'in',
          ['get', 'name_th'],
          ['literal', ['สงขลา', 'เพชรบุรี', 'กาญจนบุรี', 'กรุงเทพมหานคร']]
        ],
        paint: {
          'line-color': '#38bdf8',
          'line-width': 2.2,
          'line-opacity': 0.95
        }
      })

      // 10. Regional Centroid Markers (Badges for the 10 Regions)
      regionMarkersRef.current = []
      PWA_REGIONS_CONFIG.forEach(reg => {
        const el = document.createElement('div')
        el.className = 'cursor-pointer group flex flex-col items-center select-none transition-transform hover:scale-110'
        el.innerHTML = `
          <div class="px-2 py-1 rounded-xl bg-slate-950/90 backdrop-blur-md text-white border text-[10.5px] font-bold flex items-center gap-1.5 shadow-2xl" style="border-color: ${reg.color}88;">
            <span class="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-black text-slate-950 shadow-xs" style="background-color: ${reg.color};">
              ${reg.id}
            </span>
            <span class="text-white tracking-wide">${reg.title}</span>
            <span class="text-[9.5px] font-normal text-slate-300">(${reg.name})</span>
          </div>
        `

        el.addEventListener('click', (e) => {
          e.stopPropagation()
          handleSelectRegion(reg)
        })

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat(reg.center)
          .addTo(map)

        regionMarkersRef.current.push(marker)
      })

      // 11. Add Pulsing Interactive Markers for Pilot Provinces
      pilotMarkersRef.current = []
      ACTIVE_PILOT_PROVINCES.forEach(prov => {
        const coords = PILOT_GEO_COORDS[prov.nameTh]
        if (!coords) return

        const el = document.createElement('div')
        el.className = 'cursor-pointer group'
        el.innerHTML = `
          <div class="relative flex items-center justify-center">
            <span class="absolute -top-7 px-2.5 py-0.5 rounded-lg bg-slate-900/95 text-[11px] text-white font-bold whitespace-nowrap border border-sky-400 shadow-xl group-hover:scale-110 transition">
              ${prov.nameTh}
            </span>
            <div class="w-7 h-7 rounded-full ${
              prov.status === 'CRITICAL' ? 'bg-rose-500' : 'bg-amber-500'
            } text-white flex items-center justify-center font-bold text-xs border-2 border-white shadow-xl animate-pulse">
              ●
            </div>
            <div class="w-11 h-11 rounded-full ${
              prov.status === 'CRITICAL' ? 'bg-rose-500/30' : 'bg-amber-500/30'
            } absolute animate-ping pointer-events-none"></div>
          </div>
        `

        el.addEventListener('click', (e) => {
          e.stopPropagation()
          map.flyTo({ center: coords, zoom: 8, duration: 800 })
          setTimeout(() => onSelectProvince(prov), 400)
        })

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat(coords)
          .addTo(map)

        pilotMarkersRef.current.push(marker)
      })

      // 12. Map Click Interaction on Regions
      map.on('click', 'pwa-regions-fill', e => {
        if (!e.features || e.features.length === 0) return
        const regId = e.features[0].properties?.region_id
        const matched = PWA_REGIONS_CONFIG.find(r => r.id === Number(regId))
        if (matched) {
          handleSelectRegion(matched)
        }
      })

      // 13. Map Hover Interaction on Regions & Provinces
      map.on('mousemove', 'pwa-regions-fill', e => {
        if (!e.features || e.features.length === 0) return
        const regId = e.features[0].properties?.region_id
        const matched = PWA_REGIONS_CONFIG.find(r => r.id === Number(regId))
        if (matched) {
          setHoveredRegion(matched)
          map.getCanvas().style.cursor = 'pointer'
        }
      })

      map.on('mouseleave', 'pwa-regions-fill', () => {
        setHoveredRegion(null)
        map.getCanvas().style.cursor = ''
      })

      // Province hover detection
      map.on('mousemove', 'provinces-dark-underlay', e => {
        if (!e.features || e.features.length === 0) return
        const feature = e.features[0]
        const nameTh = feature.properties?.name_th
        const nameEn = feature.properties?.name_en
        const matched = PROVINCES_MAP.find(p => p.nameTh === nameTh)

        if (matched) {
          setHoveredProvince(matched)
        } else {
          setHoveredProvince({
            id: nameEn || '',
            code: '',
            nameTh: nameTh || '',
            nameEn: nameEn || '',
            region: feature.properties?.region_title ? `${feature.properties.region_title} (${feature.properties.region_name})` : 'ไม่มีข้อมูลเขตนำร่อง',
            center: { x: 0, y: 0 },
            dmaCount: 0,
            pipeCount: 0,
            nrwRatio: 0,
            inflow: 0,
            status: 'NORMAL',
            svgPath: '',
            dmaCodes: [],
            hasData: false
          })
        }
      })

      map.on('mouseleave', 'provinces-dark-underlay', () => {
        setHoveredProvince(null)
      })
    })

    return () => {
      pilotMarkersRef.current.forEach(m => m.remove())
      pilotMarkersRef.current = []
      regionMarkersRef.current.forEach(m => m.remove())
      regionMarkersRef.current = []
      map.remove()
      mapRef.current = null
    }
  }, [basemapStyle])

  // React to selectedRegionId changes to highlight region polygon dynamically
  useEffect(() => {
    if (!mapRef.current) return
    const map = mapRef.current
    if (!map.isStyleLoaded() || !map.getLayer('pwa-regions-fill')) return

    if (selectedRegionId === null) {
      map.setPaintProperty('pwa-regions-fill', 'fill-opacity', 0.45)
      map.setPaintProperty('pwa-regions-borders-glow', 'line-opacity', 0.45)
    } else {
      map.setPaintProperty('pwa-regions-fill', 'fill-opacity', [
        'case',
        ['==', ['get', 'region_id'], selectedRegionId],
        0.75,
        0.15
      ])
      map.setPaintProperty('pwa-regions-borders-glow', 'line-opacity', [
        'case',
        ['==', ['get', 'region_id'], selectedRegionId],
        0.9,
        0.15
      ])
    }
  }, [selectedRegionId])

  // Toggle Region Polygons visibility
  useEffect(() => {
    if (!mapRef.current) return
    const map = mapRef.current
    if (!map.isStyleLoaded()) return

    const visibility = showRegionPolygons ? 'visible' : 'none'
    if (map.getLayer('pwa-regions-fill')) map.setLayoutProperty('pwa-regions-fill', 'visibility', visibility)
    if (map.getLayer('pwa-regions-borders-glow')) map.setLayoutProperty('pwa-regions-borders-glow', 'visibility', visibility)
    if (map.getLayer('pwa-regions-borders-line')) map.setLayoutProperty('pwa-regions-borders-line', 'visibility', visibility)
  }, [showRegionPolygons])

  // Toggle Region Badges visibility
  useEffect(() => {
    regionMarkersRef.current.forEach(marker => {
      const el = marker.getElement()
      el.style.display = showRegionBadges ? 'flex' : 'none'
    })
  }, [showRegionBadges])

  return (
    <div className="w-full bg-[#161a23] rounded-2xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col">
      {/* 1. Header Toolbar */}
      <div className="px-6 py-4 border-b border-slate-800/80 bg-slate-900/80 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 text-sky-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>แผนที่โครงข่าย กปภ. 10 เขต 74 จังหวัด</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30">
                  Polygon 10 เขต
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                แบ่งเขตการประปาส่วนภูมิภาค (กปภ.) ครบ 10 เขต · คลิกเพื่อสำรวจขอบเขต Polygon และระบบท่อประธาน
              </p>
            </div>
          </div>
        </div>

        {/* Basemap Switcher + Layer Toggles */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Layer Controls */}
          <div className="flex items-center bg-slate-800/80 p-1 rounded-xl text-xs font-medium text-slate-300 border border-slate-700">
            <button
              onClick={() => setShowRegionPolygons(prev => !prev)}
              className={`px-2.5 py-1.5 rounded-lg transition text-xs font-semibold ${
                showRegionPolygons ? 'bg-sky-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              ขอบเขต 10 เขต
            </button>
            <button
              onClick={() => setShowRegionBadges(prev => !prev)}
              className={`px-2.5 py-1.5 rounded-lg transition text-xs font-semibold ${
                showRegionBadges ? 'bg-sky-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              ป้ายชื่อเขต
            </button>
          </div>

          {/* Basemap Switcher */}
          <div className="flex items-center bg-slate-800/80 p-1 rounded-xl text-xs font-semibold text-slate-300 border border-slate-700">
            <button
              onClick={() => setBasemapStyle('terrain')}
              className={`px-2.5 py-1.5 rounded-lg transition ${
                basemapStyle === 'terrain' ? 'bg-blue-600 text-white shadow-xs font-bold' : 'hover:text-white'
              }`}
            >
              ⛰️ ภูมิประเทศ
            </button>
            <button
              onClick={() => setBasemapStyle('streets')}
              className={`px-2.5 py-1.5 rounded-lg transition ${
                basemapStyle === 'streets' ? 'bg-blue-600 text-white shadow-xs font-bold' : 'hover:text-white'
              }`}
            >
              🛣️ ถนน
            </button>
            <button
              onClick={() => setBasemapStyle('satellite')}
              className={`px-2.5 py-1.5 rounded-lg transition ${
                basemapStyle === 'satellite' ? 'bg-blue-600 text-white shadow-xs font-bold' : 'hover:text-white'
              }`}
            >
              🛰️ ดาวเทียม
            </button>
            <button
              onClick={() => setBasemapStyle('dark')}
              className={`px-2.5 py-1.5 rounded-lg transition ${
                basemapStyle === 'dark' ? 'bg-blue-600 text-white shadow-xs font-bold' : 'hover:text-white'
              }`}
            >
              🌙 ดาร์ก
            </button>
          </div>
        </div>
      </div>

      {/* 2. Interactive 10 PWA Regions Filter Bar */}
      <div className="px-6 py-2.5 bg-slate-900/95 border-b border-slate-800/90 overflow-x-auto scrollbar-none flex items-center gap-2">
        <span className="text-xs font-bold text-slate-400 shrink-0 pr-1 border-r border-slate-800 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-sky-400" />
          <span>เลือกเขต:</span>
        </span>

        {/* Button All Regions */}
        <button
          onClick={() => handleSelectRegion(null)}
          className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
            selectedRegionId === null
              ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-400'
              : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700/80 border border-slate-700/60'
          }`}
        >
          <span>ทั้งหมด 10 เขต (74 จังหวัด)</span>
        </button>

        {/* 10 Region Buttons */}
        {PWA_REGIONS_CONFIG.map(reg => {
          const isSelected = selectedRegionId === reg.id
          return (
            <button
              key={reg.id}
              onClick={() => handleSelectRegion(reg)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-2 border ${
                isSelected
                  ? 'text-white shadow-md ring-2'
                  : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700/80 border-slate-700/70 hover:text-white'
              }`}
              style={{
                backgroundColor: isSelected ? `${reg.color}33` : undefined,
                borderColor: isSelected ? reg.color : undefined,
                boxShadow: isSelected ? `0 0 12px ${reg.color}44` : undefined
              }}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: reg.color }}
              />
              <span className="font-bold">{reg.title}</span>
              <span className="text-[11px] opacity-80 font-normal">({reg.name})</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-900/80 text-slate-400 font-mono">
                {reg.provinceCount} จว.
              </span>
            </button>
          )
        })}
      </div>

      {/* 3. Main MapLibre GL Map Stage */}
      <div className="relative w-full h-[760px] bg-[#11141c] overflow-hidden select-none">
        {/* Map Container */}
        <div ref={mapContainerRef} className="w-full h-full" />

        {/* Top Info Banner Overlay */}
        <div className="absolute top-4 left-5 z-10 flex items-center gap-3 bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-700 text-xs text-slate-300 shadow-2xl pointer-events-none">
          <Droplets className="w-4 h-4 text-sky-400" />
          <span>
            ฐานข้อมูล กปภ.: <strong className="text-white">10 เขต</strong> ·{' '}
            <strong className="text-white">74 จังหวัด</strong> ·{' '}
            <strong className="text-white">{dmaZones.length || 13}</strong> โซน DMA ·{' '}
            <strong className="text-white">{pipeAssets.length || 17}</strong> ท่อประธาน ·{' '}
            <strong className="text-white">{incidents.length || 16}</strong> แจ้งซ่อม OCS
          </span>
        </div>

        {/* 4. Active Selected Region HUD Card (Left Panel) */}
        {activeRegion && (
          <div className="absolute top-16 left-5 z-20 w-84 bg-slate-900/95 backdrop-blur-md rounded-2xl border p-4 shadow-2xl text-slate-200 space-y-3 animate-in fade-in slide-in-from-left duration-200"
            style={{ borderColor: `${activeRegion.color}88` }}
          >
            {/* Region Card Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center font-black text-slate-950 text-sm shadow-md"
                  style={{ backgroundColor: activeRegion.color }}
                >
                  {activeRegion.id}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>{activeRegion.title}</span>
                    <span
                      className="px-1.5 py-0.5 rounded text-[9.5px] font-bold"
                      style={{
                        backgroundColor: `${activeRegion.color}22`,
                        color: activeRegion.color
                      }}
                    >
                      {activeRegion.name}
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    ครอบคลุมพื้นที่ทั้งหมด {activeRegion.provinceCount} จังหวัด
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleSelectRegion(null)}
                className="w-6 h-6 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition"
                title="ปิดหน้านี้และดูทั้งประเทศ"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* List of Provinces in this Region */}
            <div>
              <div className="text-[11px] font-bold text-slate-400 mb-1.5 flex items-center justify-between">
                <span>รายชื่อ {activeRegion.provinceCount} จังหวัดในเขต:</span>
                <span className="text-[10px] text-sky-400 font-normal">คลิกจังหวัดนำร่องเพื่อดูผังท่อ</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeRegion.provinces.map(pName => {
                  const pilot = ACTIVE_PILOT_PROVINCES.find(p => p.nameTh === pName)
                  return (
                    <button
                      key={pName}
                      onClick={() => {
                        if (pilot) {
                          onSelectProvince(pilot)
                        } else {
                          const prov = PROVINCES_MAP.find(p => p.nameTh === pName)
                          if (prov) {
                            mapRef.current?.flyTo({
                              center: [activeRegion.center[0], activeRegion.center[1]],
                              zoom: 8.5,
                              duration: 800
                            })
                          }
                        }
                      }}
                      className={`px-2 py-1 rounded-lg text-[11px] font-medium transition flex items-center gap-1 ${
                        pilot
                          ? 'bg-sky-500/20 text-sky-300 border border-sky-400/50 hover:bg-sky-500/30 font-bold'
                          : 'bg-slate-800/80 text-slate-300 border border-slate-700/60 hover:bg-slate-700/80 hover:text-white'
                      }`}
                    >
                      {pilot && <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />}
                      <span>{pName}</span>
                      {pilot && <ExternalLink className="w-2.5 h-2.5 text-sky-400" />}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Region Key Water Telemetry Metrics */}
            <div className="grid grid-cols-2 gap-2 text-xs pt-1">
              <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60">
                <span className="text-[10.5px] text-slate-400 block">ปริมาณจ่าย Inflow:</span>
                <span className="font-mono text-sm font-bold text-white mt-0.5 block">
                  {activeRegion.inflow.toLocaleString()} <span className="text-[10px] text-slate-400 font-normal">m³/วัน</span>
                </span>
              </div>
              <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60">
                <span className="text-[10.5px] text-slate-400 block">น้ำสูญเสีย NRW:</span>
                <span
                  className={`font-mono text-sm font-bold mt-0.5 block ${
                    activeRegion.nrwRatio > 22
                      ? 'text-rose-400'
                      : activeRegion.nrwRatio > 18
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                  }`}
                >
                  {activeRegion.nrwRatio}%
                </span>
              </div>
              <div className="bg-slate-800/60 p-2 rounded-xl border border-slate-700/60">
                <span className="text-[10px] text-slate-400 block">โซน DMA & ท่อประธาน:</span>
                <span className="font-mono text-xs font-bold text-slate-200 mt-0.5 block">
                  {activeRegion.dmaCount} DMA · {activeRegion.pipeCount} ท่อ
                </span>
              </div>
              <div className="bg-slate-800/60 p-2 rounded-xl border border-slate-700/60">
                <span className="text-[10px] text-slate-400 block">สถานะระบบประปา:</span>
                <span className="flex items-center gap-1.5 font-bold text-xs mt-0.5">
                  {activeRegion.status === 'CRITICAL' ? (
                    <span className="text-rose-400 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> วิกฤต
                    </span>
                  ) : activeRegion.status === 'WARNING' ? (
                    <span className="text-amber-400 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> เฝ้าระวัง
                    </span>
                  ) : (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> ปกติ
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* Fast Action Footer */}
            <div className="pt-1 flex items-center justify-between border-t border-slate-800/80">
              <span className="text-[10.5px] text-slate-400">
                แจ้งซ่อม OCS: <strong className="text-white">{activeRegion.incidentCount}</strong> จุด
              </span>
              <button
                onClick={() => {
                  const pilot = activeRegion.provinces
                    .map(name => ACTIVE_PILOT_PROVINCES.find(p => p.nameTh === name))
                    .find(Boolean)
                  if (pilot) {
                    onSelectProvince(pilot)
                  } else {
                    alert(`กปภ.เขต ${activeRegion.id} (${activeRegion.name}): ระบบจัดเก็บข้อมูล Telemetry ครบทั้ง ${activeRegion.provinceCount} จังหวัด ขณะนี้เปิดแสดงผลระดับภูมิภาค`)
                  }
                }}
                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition"
              >
                <span>เข้าสู่ผังระบบ</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* 5. Floating HUD Leader Cards (Kanchanaburi, Bangkok, Phetchaburi, Songkhla) */}
        {!selectedRegionId && (
          <>
            {kn && (
              <div
                onClick={() => onSelectProvince(kn)}
                className="absolute left-5 top-20 z-10 w-60 bg-slate-900/95 backdrop-blur-md rounded-xl border border-rose-500/50 p-3 shadow-2xl cursor-pointer hover:border-rose-400 hover:scale-105 transition-all group"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-2">
                  <div>
                    <span className="font-bold text-white text-xs">{kn.nameTh}</span>
                    <span className="text-[10px] text-sky-400 ml-1.5 font-semibold">กปภ.เขต 3</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                    CRITICAL
                  </span>
                </div>
                <div className="space-y-1 text-[11px] text-slate-300">
                  <div className="flex justify-between">
                    <span>ปริมาณจ่าย Inflow:</span>
                    <span className="font-mono text-white font-bold">{kn.inflow.toLocaleString()} m³/วัน</span>
                  </div>
                  <div className="flex justify-between">
                    <span>น้ำสูญเสีย NRW:</span>
                    <span className="font-mono text-rose-400 font-bold">{kn.nrwRatio}%</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-[10px] pt-1">
                    <span>{kn.dmaCount} โซน DMA · {kn.pipeCount} ท่อ</span>
                    <span className="text-sky-400 group-hover:underline flex items-center gap-1 font-semibold">
                      ผัง 3D <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            )}

            {bkk && (
              <div
                onClick={() => onSelectProvince(bkk)}
                className="absolute right-5 top-20 z-10 w-64 bg-slate-900/95 backdrop-blur-md rounded-xl border border-rose-500/50 p-3 shadow-2xl cursor-pointer hover:border-rose-400 hover:scale-105 transition-all group"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-2">
                  <div>
                    <span className="font-bold text-white text-xs">{bkk.nameTh}</span>
                    <span className="text-[10px] text-slate-400 ml-1.5">(กปน.)</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                    CRITICAL
                  </span>
                </div>
                <div className="space-y-1 text-[11px] text-slate-300">
                  <div className="flex justify-between">
                    <span>ปริมาณจ่าย Inflow:</span>
                    <span className="font-mono text-white font-bold">{bkk.inflow.toLocaleString()} m³/วัน</span>
                  </div>
                  <div className="flex justify-between">
                    <span>น้ำสูญเสีย NRW:</span>
                    <span className="font-mono text-rose-400 font-bold">{bkk.nrwRatio}%</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-[10px] pt-1">
                    <span>{bkk.dmaCount} โซน DMA · {bkk.pipeCount} ท่อ</span>
                    <span className="text-sky-400 group-hover:underline flex items-center gap-1 font-semibold">
                      ผัง 3D <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            )}

            {pb && (
              <div
                onClick={() => onSelectProvince(pb)}
                className="absolute left-5 top-56 z-10 w-60 bg-slate-900/95 backdrop-blur-md rounded-xl border border-rose-500/50 p-3 shadow-2xl cursor-pointer hover:border-rose-400 hover:scale-105 transition-all group"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-2">
                  <div>
                    <span className="font-bold text-white text-xs">{pb.nameTh}</span>
                    <span className="text-[10px] text-sky-400 ml-1.5 font-semibold">กปภ.เขต 3</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                    CRITICAL
                  </span>
                </div>
                <div className="space-y-1 text-[11px] text-slate-300">
                  <div className="flex justify-between">
                    <span>ปริมาณจ่าย Inflow:</span>
                    <span className="font-mono text-white font-bold">{pb.inflow.toLocaleString()} m³/วัน</span>
                  </div>
                  <div className="flex justify-between">
                    <span>น้ำสูญเสีย NRW:</span>
                    <span className="font-mono text-rose-400 font-bold">{pb.nrwRatio}%</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-[10px] pt-1">
                    <span>{pb.dmaCount} โซน DMA · {pb.pipeCount} ท่อ</span>
                    <span className="text-sky-400 group-hover:underline flex items-center gap-1 font-semibold">
                      ผัง 3D <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            )}

            {sk && (
              <div
                onClick={() => onSelectProvince(sk)}
                className="absolute right-5 bottom-12 z-10 w-64 bg-slate-900/95 backdrop-blur-md rounded-xl border border-amber-500/50 p-3 shadow-2xl cursor-pointer hover:border-amber-400 hover:scale-105 transition-all group"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-2">
                  <div>
                    <span className="font-bold text-white text-xs">{sk.nameTh}</span>
                    <span className="text-[10px] text-amber-400 ml-1.5 font-semibold">กปภ.เขต 5</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    WARNING
                  </span>
                </div>
                <div className="space-y-1 text-[11px] text-slate-300">
                  <div className="flex justify-between">
                    <span>ปริมาณจ่าย Inflow:</span>
                    <span className="font-mono text-white font-bold">{sk.inflow.toLocaleString()} m³/วัน</span>
                  </div>
                  <div className="flex justify-between">
                    <span>น้ำสูญเสีย NRW:</span>
                    <span className="font-mono text-amber-400 font-bold">{sk.nrwRatio}%</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-[10px] pt-1">
                    <span>{sk.dmaCount} โซน DMA · {sk.pipeCount} ท่อ</span>
                    <span className="text-sky-400 group-hover:underline flex items-center gap-1 font-semibold">
                      ผัง 3D <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Map Floating Zoom & Compass Controls */}
        <div className="absolute bottom-5 left-5 z-10 flex flex-col gap-1.5 bg-slate-900/90 backdrop-blur-md p-1.5 rounded-xl border border-slate-700 shadow-2xl">
          <button
            onClick={() => mapRef.current?.zoomIn()}
            title="Zoom In"
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-800 text-slate-300"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => mapRef.current?.zoomOut()}
            title="Zoom Out"
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-800 text-slate-300"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              handleSelectRegion(null)
            }}
            title="Reset Map View"
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-800 text-slate-300"
          >
            <Compass className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic Hover Tooltip (Bottom Center) */}
        {(hoveredRegion || hoveredProvince) && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 bg-slate-900/95 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-700 text-xs text-white shadow-2xl flex items-center gap-3">
            {hoveredRegion && (
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: hoveredRegion.color }}
                />
                <span className="font-bold text-white">{hoveredRegion.title}</span>
                <span className="text-slate-400">({hoveredRegion.name})</span>
                <span className="text-slate-500 font-mono">· {hoveredRegion.provinceCount} จังหวัด</span>
              </div>
            )}

            {hoveredProvince && (
              <div className="flex items-center gap-2 pl-3 border-l border-slate-700">
                <span className="font-semibold text-sky-300">{hoveredProvince.nameTh}</span>
                {hoveredProvince.hasData ? (
                  <span className="text-[10.5px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                    มีผังนำร่อง 3D
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400">
                    {hoveredProvince.region}
                  </span>
                )}
              </div>
            )}

            <button
              onClick={() => {
                if (hoveredRegion) handleSelectRegion(hoveredRegion)
              }}
              className="ml-2 px-2.5 py-1 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-[11px] rounded-lg transition"
            >
              ดูรายละเอียดเขต
            </button>
          </div>
        )}
      </div>

      {/* 6. Bottom Summary Bar */}
      <div className="px-6 py-3.5 bg-slate-900/90 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
            <span>โครงข่าย 10 เขต กปภ. (74 จังหวัด)</span>
          </div>
          <span className="text-slate-700">|</span>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
            <span>กปน. (กรุงเทพฯ, นนทบุรี, สมุทรปราการ)</span>
          </div>
        </div>

        {/* Quick Pilot Switchers */}
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium">เข้าสู่ผัง Digital Twin จังหวัดนำร่อง:</span>
          {ACTIVE_PILOT_PROVINCES.map(prov => (
            <button
              key={prov.code}
              onClick={() => onSelectProvince(prov)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/90 border border-slate-700 hover:border-sky-400 hover:bg-slate-700 text-slate-200 transition text-xs font-semibold"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  prov.status === 'CRITICAL' ? 'bg-rose-500' : 'bg-amber-500'
                }`}
              />
              <span>{prov.nameTh}</span>
              <ArrowRight className="w-3 h-3 text-slate-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
