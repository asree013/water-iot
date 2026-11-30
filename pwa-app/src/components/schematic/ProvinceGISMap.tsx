import React, { useEffect, useRef, useState } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import {
  ZoomIn,
  ZoomOut,
  Compass,
  Navigation,
  Layers,
  Network,
  Radio,
  Building2,
  Box
} from 'lucide-react'
import { SupplyDemandCard } from './SupplyDemandCard'
import { SelectedObjectDetail } from './SelectedObjectCard'
import { ProvinceData } from './ThailandGISMap'
import pilotProvincePolygons from '@/data/pilotProvincePolygons.json'

interface ProvinceGISMapProps {
  province: ProvinceData
  selectedObject: SelectedObjectDetail
  onSelectObject: (obj: SelectedObjectDetail) => void
  isPumpAbnormal: boolean
  isPressureDrop: boolean
  currentPressure: number
  onBackToThailand: () => void
}

interface GISMarkerItem {
  marker: maplibregl.Marker
  category: 'sensors' | 'buildings' | 'burst'
}

// Configuration per pilot province with realistic GIS layout
const PROVINCE_CONFIGS: Record<
  string,
  {
    center: [number, number] // [lng, lat]
    zoom: number
    lakeOrRiver: string
    mountains: string
    dmaPolygons: Array<{
      code: string
      name: string
      coordinates: [number, number][]
      color: string
    }>
    pipes: Array<{
      id: string
      name: string
      material: string
      diameter: number
      coordinates: [number, number][]
      pressure: number
      flow: number
    }>
    assets: Array<{
      id: string
      name: string
      category: 'sensors' | 'buildings'
      type: 'intake' | 'pump' | 'tower' | 'meter'
      position: [number, number]
      flowRate: number
      pressure: number
      pumpState: string
      tankLevel: number
      subtitle?: string
      description: string
    }>
    burstLocation: [number, number]
  }
> = {
  สงขลา: {
    center: [100.5954, 7.1898],
    zoom: 11.8,
    lakeOrRiver: 'ทะเลสาบสงขลา (Songkhla Lake) & แหลมสมิหลา',
    mountains: 'ทิวเขาคอหงส์ & เขารูปช้าง',
    dmaPolygons: [
      {
        code: 'DMA-SK-01',
        name: 'โซนเทศบาลนครสงขลา-ชลาทัศน์ (DMA ZONE A)',
        color: '#10b981',
        coordinates: [
          [100.585, 7.205],
          [100.615, 7.202],
          [100.612, 7.172],
          [100.582, 7.175],
          [100.585, 7.205]
        ]
      },
      {
        code: 'DMA-SK-02',
        name: 'โซนหาดใหญ่-คอหงส์ (DMA ZONE B)',
        color: '#0284c7',
        coordinates: [
          [100.46, 7.03],
          [100.51, 7.02],
          [100.495, 6.985],
          [100.45, 6.99],
          [100.46, 7.03]
        ]
      },
      {
        code: 'DMA-SK-03',
        name: 'โซนสะเดา-ด่านนอก (DMA ZONE C)',
        color: '#f59e0b',
        coordinates: [
          [100.40, 6.66],
          [100.44, 6.65],
          [100.43, 6.62],
          [100.39, 6.63],
          [100.40, 6.66]
        ]
      }
    ],
    pipes: [
      {
        id: 'PIPE-SK-01',
        name: 'ท่อประธานถนนชลาทัศน์ (HDPE 200mm)',
        material: 'HDPE',
        diameter: 200,
        coordinates: [
          [100.582, 7.175],
          [100.590, 7.182],
          [100.595, 7.189],
          [100.599, 7.193],
          [100.608, 7.201]
        ],
        pressure: 3.17,
        flow: 78.8
      },
      {
        id: 'PIPE-SK-02',
        name: 'ท่อประธานเลียบทะเลสาบ (PVC 150mm)',
        material: 'PVC',
        diameter: 150,
        coordinates: [
          [100.582, 7.175],
          [100.588, 7.182],
          [100.591, 7.192],
          [100.595, 7.198]
        ],
        pressure: 3.12,
        flow: 45.2
      },
      {
        id: 'PIPE-SK-05',
        name: 'ท่อส่งน้ำหลักสถานีหัวเขาแดง (เหล็กเหนียว 350mm)',
        material: 'เหล็กเหนียว',
        diameter: 350,
        coordinates: [
          [100.575, 7.215],
          [100.582, 7.195],
          [100.590, 7.182]
        ],
        pressure: 3.45,
        flow: 120.0
      }
    ],
    assets: [
      {
        id: 'RW-P01',
        name: 'ห้องสูบน้ำดิบ RW-P01',
        category: 'buildings',
        type: 'intake',
        position: [100.582, 7.175],
        flowRate: 212.8,
        pressure: 3.9,
        pumpState: 'RUN',
        tankLevel: 84.6,
        subtitle: 'อ่างชลประทาน → หอเก็บน้ำ WT-01',
        description: 'สถานีสูบน้ำดิบริมทะเลสาบสงขลา ส่งเข้าหอเก็บน้ำและโรงกรอง'
      },
      {
        id: 'WT-01',
        name: 'หอเก็บน้ำ WT-01 LEVEL SENSOR',
        category: 'buildings',
        type: 'tower',
        position: [100.595, 7.189],
        flowRate: 78.8,
        pressure: 3.45,
        pumpState: 'STANDBY',
        tankLevel: 84.6,
        subtitle: 'เขารูปช้าง (Elevated Gravity Tank)',
        description: 'หอถังสูงเขารูปช้าง จ่ายน้ำด้วยแรงโน้มถ่วงเข้าตัวเมือง'
      },
      {
        id: 'PUMP_01',
        name: 'PUMP_01',
        category: 'sensors',
        type: 'pump',
        position: [100.599, 7.193],
        flowRate: 49.2,
        pressure: 3.17,
        pumpState: 'RUN',
        tankLevel: 84.6,
        subtitle: '88.1 health · 257h PTTF',
        description: 'ปั๊มสูบจ่ายน้ำประธานเข้าพื้นที่เศรษฐกิจเทศบาลนครสงขลา'
      },
      {
        id: 'PUMP_02',
        name: 'PUMP_02',
        category: 'sensors',
        type: 'pump',
        position: [100.601, 7.194],
        flowRate: 47.89,
        pressure: 3.17,
        pumpState: 'RUN',
        tankLevel: 84.6,
        subtitle: '87.7 health · 256h PTTF',
        description: 'ปั๊มคู่ขนานความเร็วรอบแปรผัน VFD สำรองโหลด'
      },
      {
        id: 'PM_01',
        name: 'Power Meter · PM_01',
        category: 'sensors',
        type: 'meter',
        position: [100.594, 7.187],
        flowRate: 49.2,
        pressure: 3.17,
        pumpState: 'RUN',
        tankLevel: 84.6,
        subtitle: '381.8 V · 41.44 kW',
        description: 'มิเตอร์วัดค่าไฟฟ้าและเพาเวอร์แฟกเตอร์ ปั๊มสูบจ่าย 1'
      },
      {
        id: 'PM_02',
        name: 'Power Meter · PM_02',
        category: 'sensors',
        type: 'meter',
        position: [100.603, 7.191],
        flowRate: 47.89,
        pressure: 3.17,
        pumpState: 'RUN',
        tankLevel: 84.6,
        subtitle: '381.8 V · 40.34 kW',
        description: 'มิเตอร์วัดค่าไฟฟ้าและกำลังงาน ปั๊มสูบจ่าย 2 VFD'
      }
    ],
    burstLocation: [100.602, 7.195]
  },
  เพชรบุรี: {
    center: [99.9392, 13.111],
    zoom: 11.5,
    lakeOrRiver: 'แม่น้ำเพชรบุรี (Phetchaburi River) & เขื่อนแก่งกระจาน',
    mountains: 'เทือกเขาแก่งกระจาน & พระนครคีรี (เขาวัง)',
    dmaPolygons: [
      {
        code: 'DMA-PB-01',
        name: 'โซนเทศบาลเมืองเพชรบุรี-เขาวัง (DMA ZONE A)',
        color: '#10b981',
        coordinates: [
          [99.92, 13.128],
          [99.965, 13.123],
          [99.955, 13.095],
          [99.915, 13.1],
          [99.92, 13.128]
        ]
      },
      {
        code: 'DMA-PB-02',
        name: 'โซนชายหาดชะอำ-สะพานหิน (DMA ZONE B)',
        color: '#0284c7',
        coordinates: [
          [99.95, 12.82],
          [99.99, 12.81],
          [99.98, 12.78],
          [99.94, 12.79],
          [99.95, 12.82]
        ]
      },
      {
        code: 'DMA-PB-03',
        name: 'โซนท่ายาง-แก่งกระจาน (DMA ZONE C)',
        color: '#f59e0b',
        coordinates: [
          [99.89, 12.98],
          [99.93, 12.97],
          [99.92, 12.94],
          [99.88, 12.95],
          [99.89, 12.98]
        ]
      }
    ],
    pipes: [
      {
        id: 'PIPE-PB-01',
        name: 'ท่อประธานถนนราชดำเนิน (PVC 150mm)',
        material: 'PVC',
        diameter: 150,
        coordinates: [
          [99.925, 13.105],
          [99.934, 13.108],
          [99.939, 13.111],
          [99.946, 13.115],
          [99.955, 13.120]
        ],
        pressure: 3.12,
        flow: 65.0
      },
      {
        id: 'PIPE-PB-02',
        name: 'ท่อประธานถนนเพชรเกษม (HDPE 200mm)',
        material: 'HDPE',
        diameter: 200,
        coordinates: [
          [99.934, 13.108],
          [99.942, 13.113],
          [99.950, 13.118]
        ],
        pressure: 3.08,
        flow: 52.4
      },
      {
        id: 'PIPE-PB-05',
        name: 'ท่อส่งน้ำดิบเขื่อนแก่งกระจาน (HDPE 300mm)',
        material: 'HDPE',
        diameter: 300,
        coordinates: [
          [99.645, 12.905],
          [99.850, 13.020],
          [99.925, 13.105]
        ],
        pressure: 3.85,
        flow: 180.0
      }
    ],
    assets: [
      {
        id: 'RW-P01',
        name: 'ห้องสูบน้ำดิบ RW-P01',
        category: 'buildings',
        type: 'intake',
        position: [99.925, 13.105],
        flowRate: 195.0,
        pressure: 3.8,
        pumpState: 'RUN',
        tankLevel: 82.5,
        subtitle: 'สถานีสูบน้ำดิบบ้านลาด (แม่น้ำเพชรบุรี)',
        description: 'สถานีสูบน้ำดิบรับน้ำจากแม่น้ำเพชรบุรีและเขื่อนแก่งกระจาน'
      },
      {
        id: 'WT-01',
        name: 'หอเก็บน้ำ WT-01 LEVEL SENSOR',
        category: 'buildings',
        type: 'tower',
        position: [99.934, 13.108],
        flowRate: 65.0,
        pressure: 3.35,
        pumpState: 'STANDBY',
        tankLevel: 82.5,
        subtitle: 'หอถังสูงเขาวัง (พระนครคีรี)',
        description: 'หอถังจ่ายน้ำบนเนินเขาวัง เสริมแรงดันน้ำสู่ชุมชนเขตเมือง'
      },
      {
        id: 'PUMP_01',
        name: 'PUMP_01',
        category: 'sensors',
        type: 'pump',
        position: [99.939, 13.111],
        flowRate: 48.0,
        pressure: 3.12,
        pumpState: 'RUN',
        tankLevel: 82.5,
        subtitle: '86.9 health · 155h PTTF',
        description: 'PUMP-PB-01 เครื่องสูบน้ำประธานจ่ายเข้าเทศบาลเมืองเพชรบุรี'
      },
      {
        id: 'PUMP_02',
        name: 'PUMP_02',
        category: 'sensors',
        type: 'pump',
        position: [99.943, 13.114],
        flowRate: 45.0,
        pressure: 3.1,
        pumpState: 'RUN',
        tankLevel: 82.5,
        subtitle: '84.5 health · 142h PTTF',
        description: 'PUMP-PB-02 เครื่องสูบน้ำจ่ายน้ำเขาวัง VFD'
      },
      {
        id: 'PM_01',
        name: 'Power Meter · PM_01',
        category: 'sensors',
        type: 'meter',
        position: [99.936, 13.109],
        flowRate: 48.0,
        pressure: 3.12,
        pumpState: 'RUN',
        tankLevel: 82.5,
        subtitle: '380.5 V · 39.8 kW',
        description: 'มิเตอร์วัดค่าไฟฟ้าและเพาเวอร์แฟกเตอร์ สถานีบ้านลาด'
      },
      {
        id: 'PM_02',
        name: 'Power Meter · PM_02',
        category: 'sensors',
        type: 'meter',
        position: [99.941, 13.112],
        flowRate: 45.0,
        pressure: 3.1,
        pumpState: 'RUN',
        tankLevel: 82.5,
        subtitle: '380.5 V · 38.6 kW',
        description: 'มิเตอร์วัดกำลังงานไฟฟ้า ปั๊มสำรองเขาวัง'
      }
    ],
    burstLocation: [99.942, 13.113]
  },
  กาญจนบุรี: {
    center: [99.5328, 14.0228],
    zoom: 11.6,
    lakeOrRiver: 'แม่น้ำแควใหญ่ & แม่น้ำแควน้อย (ต้นกำเนิดแม่น้ำแม่กลอง)',
    mountains: 'เทือกเขาตะนาวศรี & ช่องเขาขาด อุทยานแห่งชาติไทรโยค',
    dmaPolygons: [
      {
        code: 'DMA-KN-01',
        name: 'โซนเทศบาลเมืองกาญจนบุรี-สะพานข้ามแม่น้ำแคว',
        color: '#0284c7',
        coordinates: [
          [99.51, 14.045],
          [99.555, 14.04],
          [99.545, 14.005],
          [99.505, 14.01],
          [99.51, 14.045]
        ]
      },
      {
        code: 'DMA-KN-02',
        name: 'โซนท่าม่วง-ท่าเรือ (DMA ZONE B)',
        color: '#10b981',
        coordinates: [
          [99.62, 13.98],
          [99.66, 13.97],
          [99.65, 13.94],
          [99.61, 13.95],
          [99.62, 13.98]
        ]
      },
      {
        code: 'DMA-KN-03',
        name: 'โซนไทรโยค (DMA ZONE C)',
        color: '#f59e0b',
        coordinates: [
          [99.12, 14.15],
          [99.18, 14.14],
          [99.17, 14.10],
          [99.11, 14.11],
          [99.12, 14.15]
        ]
      }
    ],
    pipes: [
      {
        id: 'PIPE-KN-01',
        name: 'ท่อประธานถนนแสงชูโต (เหล็กเหนียว 300mm)',
        material: 'เหล็กเหนียว',
        diameter: 300,
        coordinates: [
          [99.515, 14.015],
          [99.525, 14.020],
          [99.532, 14.026],
          [99.545, 14.038]
        ],
        pressure: 3.25,
        flow: 82.4
      },
      {
        id: 'PIPE-KN-02',
        name: 'ท่อประธานเลียบสะพานข้ามแม่น้ำแคว (HDPE 250mm)',
        material: 'HDPE',
        diameter: 250,
        coordinates: [
          [99.515, 14.015],
          [99.520, 14.035],
          [99.530, 14.042]
        ],
        pressure: 3.2,
        flow: 64.0
      },
      {
        id: 'PIPE-KN-05',
        name: 'ท่อส่งน้ำดิบแควน้อย (HDPE 300mm)',
        material: 'HDPE',
        diameter: 300,
        coordinates: [
          [99.125, 14.398],
          [99.350, 14.180],
          [99.515, 14.015]
        ],
        pressure: 3.9,
        flow: 160.0
      }
    ],
    assets: [
      {
        id: 'RW-P01',
        name: 'ห้องสูบน้ำดิบ RW-P01',
        category: 'buildings',
        type: 'intake',
        position: [99.515, 14.015],
        flowRate: 225.0,
        pressure: 3.95,
        pumpState: 'RUN',
        tankLevel: 88.0,
        subtitle: 'สถานีสูบน้ำดิบแม่น้ำแควใหญ่',
        description: 'สถานีสูบน้ำดิบริมแม่น้ำแคว ส่งเข้าโรงผลิตน้ำประปาเมืองกาญจนบุรี'
      },
      {
        id: 'WT-01',
        name: 'หอเก็บน้ำ WT-01 LEVEL SENSOR',
        category: 'buildings',
        type: 'tower',
        position: [99.525, 14.020],
        flowRate: 82.4,
        pressure: 3.4,
        pumpState: 'STANDBY',
        tankLevel: 88.0,
        subtitle: 'หอถังสูงเขาตอง กาญจนบุรี',
        description: 'หอถังสูงจ่ายน้ำแรงโน้มถ่วงเข้าย่านการค้าถนนแสงชูโต'
      },
      {
        id: 'PUMP_01',
        name: 'PUMP_01',
        category: 'sensors',
        type: 'pump',
        position: [99.528, 14.023],
        flowRate: 52.0,
        pressure: 3.25,
        pumpState: 'WARNING',
        tankLevel: 88.0,
        subtitle: '61.3 health · 34h PTTF (Cavitation Alert)',
        description: 'PUMP-KN-01 เครื่องสูบน้ำแม่น้ำแคว ตรวจพบ Cavitation ใบพัดสึกหรอ'
      },
      {
        id: 'PUMP_02',
        name: 'PUMP_02',
        category: 'sensors',
        type: 'pump',
        position: [99.532, 14.026],
        flowRate: 50.0,
        pressure: 3.2,
        pumpState: 'RUN',
        tankLevel: 88.0,
        subtitle: '85.0 health · 145h PTTF',
        description: 'PUMP-KN-02 เครื่องสูบน้ำเพิ่มแรงดันท่าม่วง VFD'
      },
      {
        id: 'PM_01',
        name: 'Power Meter · PM_01',
        category: 'sensors',
        type: 'meter',
        position: [99.523, 14.018],
        flowRate: 52.0,
        pressure: 3.25,
        pumpState: 'WARNING',
        tankLevel: 88.0,
        subtitle: '382.1 V · 44.5 kW',
        description: 'มิเตอร์วัดค่าไฟฟ้าปั๊มสูบจ่ายประธานแสงชูโต'
      },
      {
        id: 'PM_02',
        name: 'Power Meter · PM_02',
        category: 'sensors',
        type: 'meter',
        position: [99.530, 14.024],
        flowRate: 50.0,
        pressure: 3.2,
        pumpState: 'RUN',
        tankLevel: 88.0,
        subtitle: '382.1 V · 42.1 kW',
        description: 'มิเตอร์วัดค่าไฟฟ้าปั๊มเพิ่มแรงดันท่าม่วง'
      }
    ],
    burstLocation: [99.535, 14.028]
  },
  กรุงเทพมหานคร: {
    center: [100.56, 13.763],
    zoom: 12.0,
    lakeOrRiver: 'แม่น้ำเจ้าพระยา (Chao Phraya River) & คลองแสนแสบ',
    mountains: 'พื้นที่ลุ่มแม่น้ำภาคกลาง & มหานครเศรษฐกิจ',
    dmaPolygons: [
      {
        code: 'DMA-BKK-01',
        name: 'โซนดินแดง-ห้วยขวาง-พญาไท (DMA ZONE A)',
        color: '#0284c7',
        coordinates: [
          [100.54, 13.78],
          [100.585, 13.775],
          [100.58, 13.745],
          [100.535, 13.75],
          [100.54, 13.78]
        ]
      },
      {
        code: 'DMA-BKK-02',
        name: 'โซนบางเขน-จตุจักร (DMA ZONE B)',
        color: '#10b981',
        coordinates: [
          [100.55, 13.88],
          [100.61, 13.87],
          [100.60, 13.82],
          [100.54, 13.83],
          [100.55, 13.88]
        ]
      },
      {
        code: 'DMA-BKK-03',
        name: 'โซนบางกะปิ-รามคำแหง (DMA ZONE C)',
        color: '#8b5cf6',
        coordinates: [
          [100.61, 13.78],
          [100.66, 13.77],
          [100.65, 13.73],
          [100.60, 13.74],
          [100.61, 13.78]
        ]
      },
      {
        code: 'DMA-BKK-04',
        name: 'โซนพระโขนง-คลองเตย (DMA ZONE D)',
        color: '#f59e0b',
        coordinates: [
          [100.57, 13.73],
          [100.61, 13.72],
          [100.60, 13.69],
          [100.56, 13.70],
          [100.57, 13.73]
        ]
      }
    ],
    pipes: [
      {
        id: 'PIPE-BKK-01',
        name: 'ท่อประธานถนนดินแดง (เหล็กเหนียว 400mm)',
        material: 'เหล็กเหนียว',
        diameter: 400,
        coordinates: [
          [100.545, 13.755],
          [100.555, 13.760],
          [100.560, 13.763],
          [100.570, 13.768],
          [100.578, 13.772]
        ],
        pressure: 3.2,
        flow: 95.0
      },
      {
        id: 'PIPE-BKK-02',
        name: 'ท่อประธานถนนรัชดาภิเษก (HDPE 300mm)',
        material: 'HDPE',
        diameter: 300,
        coordinates: [
          [100.560, 13.763],
          [100.568, 13.771],
          [100.575, 13.782]
        ],
        pressure: 3.15,
        flow: 78.0
      },
      {
        id: 'PIPE-BKK-06',
        name: 'ท่อส่งน้ำหลักโรงกรองสามเสน (เหล็กเหนียว 600mm)',
        material: 'เหล็กเหนียว',
        diameter: 600,
        coordinates: [
          [100.505, 13.745],
          [100.528, 13.752],
          [100.545, 13.755]
        ],
        pressure: 3.9,
        flow: 350.0
      }
    ],
    assets: [
      {
        id: 'RW-P01',
        name: 'ห้องสูบน้ำดิบ RW-P01',
        category: 'buildings',
        type: 'intake',
        position: [100.545, 13.755],
        flowRate: 280.0,
        pressure: 3.85,
        pumpState: 'RUN',
        tankLevel: 86.0,
        subtitle: 'สถานีสูบจ่ายน้ำประธานดินแดง',
        description: 'สถานีสูบจ่ายน้ำแรงดันสูงเข้าเครือข่ายกรุงเทพชั้นใน'
      },
      {
        id: 'WT-01',
        name: 'หอเก็บน้ำ WT-01 LEVEL SENSOR',
        category: 'buildings',
        type: 'tower',
        position: [100.555, 13.760],
        flowRate: 95.0,
        pressure: 3.45,
        pumpState: 'STANDBY',
        tankLevel: 86.0,
        subtitle: 'ถังเก็บน้ำใสคลองเตย-ดินแดง',
        description: 'ถังพักน้ำใสความจุสูง ควบคุมแรงดันและปริมาณน้ำแจกจ่าย'
      },
      {
        id: 'PUMP_01',
        name: 'PUMP_01',
        category: 'sensors',
        type: 'pump',
        position: [100.560, 13.763],
        flowRate: 58.0,
        pressure: 3.2,
        pumpState: 'RUN',
        tankLevel: 86.0,
        subtitle: '91.3 health · 190h PTTF (Excellent)',
        description: 'PUMP-BKK-01 ปั๊มสูบจ่ายประธาน กทม 1 (ดินแดง-รัชดาภิเษก)'
      },
      {
        id: 'PUMP_02',
        name: 'PUMP_02',
        category: 'sensors',
        type: 'pump',
        position: [100.568, 13.771],
        flowRate: 40.0,
        pressure: 3.0,
        pumpState: 'TRIP',
        tankLevel: 86.0,
        subtitle: '41.6 health · 10h PTTF (Critical Bearing)',
        description: 'PUMP-BKK-02 เครื่องสูบน้ำสุทธิสาร สั่นสะเทือนวิกฤตตลับลูกปืนร้อนจัด'
      },
      {
        id: 'PM_01',
        name: 'Power Meter · PM_01',
        category: 'sensors',
        type: 'meter',
        position: [100.552, 13.758],
        flowRate: 58.0,
        pressure: 3.2,
        pumpState: 'RUN',
        tankLevel: 86.0,
        subtitle: '385.0 V · 58.2 kW',
        description: 'มิเตอร์วัดค่าไฟฟ้าสถานีสูบจ่ายน้ำดินแดง'
      },
      {
        id: 'PM_02',
        name: 'Power Meter · PM_02',
        category: 'sensors',
        type: 'meter',
        position: [100.564, 13.767],
        flowRate: 40.0,
        pressure: 3.0,
        pumpState: 'TRIP',
        tankLevel: 86.0,
        subtitle: '385.0 V · 54.8 kW',
        description: 'มิเตอร์วัดค่าไฟฟ้าสถานีสูบน้ำสุทธิสาร'
      }
    ],
    burstLocation: [100.565, 13.766]
  }
}

export const ProvinceGISMap: React.FC<ProvinceGISMapProps> = ({
  province,
  selectedObject: _selectedObject,
  onSelectObject,
  isPumpAbnormal,
  isPressureDrop,
  currentPressure,
  onBackToThailand
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const markersRef = useRef<GISMarkerItem[]>([])

  // Basemap style switcher: 'streets' | 'terrain' | 'satellite' | 'osm'
  const [basemapStyle, setBasemapStyle] = useState<'streets' | 'terrain' | 'satellite' | 'osm'>('streets')

  // Layer switches matching user interface (Image: โครงข่าย, เซนเซอร์, อาคาร, พื้นที่บริการ)
  const [showPipes, setShowPipes] = useState(true)
  const [showSensors, setShowSensors] = useState(true)
  const [showBuildings, setShowBuildings] = useState(true)
  const [showDMA, setShowDMA] = useState(true)
  const [showPolygon, setShowPolygon] = useState(true)

  const config =
    PROVINCE_CONFIGS[province.nameTh] || PROVINCE_CONFIGS['สงขลา']

  // Get province GeoJSON feature from pilotProvincePolygons.json
  const provinceFeature = (pilotProvincePolygons as Record<string, GeoJSON.Feature>)[
    province.nameTh
  ]

  // Initialize MapLibre GL Map
  useEffect(() => {
    if (!mapContainerRef.current) return

    // High quality, 100% free basemap tiles with NO API KEY required
    let tileUrl =
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}'
    let attribution = '&copy; Esri &copy; OpenStreetMap contributors · PWA GIS'

    if (basemapStyle === 'terrain') {
      // Topographic terrain: shows shaded relief, mountain ranges, rivers, roads
      tileUrl =
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}'
    } else if (basemapStyle === 'satellite') {
      // Crystal clear satellite imagery
      tileUrl =
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
    } else if (basemapStyle === 'osm') {
      // Standard OpenStreetMap
      tileUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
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
            maxzoom: 19
          }
        ]
      },
      center: config.center,
      zoom: config.zoom,
      pitch: 35,
      bearing: 15
    })

    mapRef.current = map

    map.on('load', () => {
      // 1. Add Province Boundary Polygon Source & Layers
      if (provinceFeature) {
        map.addSource('province-boundary', {
          type: 'geojson',
          data: provinceFeature
        })

        // Outer Glow / Fill
        map.addLayer({
          id: 'province-boundary-fill',
          type: 'fill',
          source: 'province-boundary',
          paint: {
            'fill-color': '#0284c7',
            'fill-opacity': 0.12
          }
        })

        // Boundary Stroke Line
        map.addLayer({
          id: 'province-boundary-line',
          type: 'line',
          source: 'province-boundary',
          paint: {
            'line-color': '#0284c7',
            'line-width': 3,
            'line-dasharray': [3, 1]
          }
        })
      }

      // 2. Add DMA Zone Polygons
      const dmaFeatures: GeoJSON.FeatureCollection = {
        type: 'FeatureCollection',
        features: config.dmaPolygons.map(dma => ({
          type: 'Feature',
          properties: { code: dma.code, name: dma.name, color: dma.color },
          geometry: {
            type: 'Polygon',
            coordinates: [dma.coordinates]
          }
        }))
      }

      map.addSource('dma-zones', {
        type: 'geojson',
        data: dmaFeatures
      })

      map.addLayer({
        id: 'dma-zones-fill',
        type: 'fill',
        source: 'dma-zones',
        paint: {
          'fill-color': ['get', 'color'],
          'fill-opacity': 0.18
        }
      })

      map.addLayer({
        id: 'dma-zones-line',
        type: 'line',
        source: 'dma-zones',
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 2.5,
          'line-dasharray': [2, 2]
        }
      })

      // 3. Add Pipe Lines
      const pipeFeatures: GeoJSON.FeatureCollection = {
        type: 'FeatureCollection',
        features: config.pipes.map(pipe => ({
          type: 'Feature',
          properties: {
            id: pipe.id,
            name: pipe.name,
            material: pipe.material,
            diameter: pipe.diameter,
            flow: pipe.flow
          },
          geometry: {
            type: 'LineString',
            coordinates: pipe.coordinates
          }
        }))
      }

      map.addSource('pipes-source', {
        type: 'geojson',
        data: pipeFeatures
      })

      // Pipe casing / glow
      map.addLayer({
        id: 'pipes-glow',
        type: 'line',
        source: 'pipes-source',
        paint: {
          'line-color': '#38bdf8',
          'line-width': 8,
          'line-opacity': 0.4
        }
      })

      // Pipe main line
      map.addLayer({
        id: 'pipes-line',
        type: 'line',
        source: 'pipes-source',
        paint: {
          'line-color': '#0284c7',
          'line-width': 4
        }
      })

      // 4. Create Interactive Markers for Assets (Buildings & Sensors)
      config.assets.forEach(asset => {
        const el = document.createElement('div')
        el.className = 'cursor-pointer group select-none transition-transform hover:scale-105'

        if (asset.type === 'meter') {
          // Power Meter / Flow Meter Tag Badge
          el.innerHTML = `
            <div class="relative flex items-center">
              <div class="px-2.5 py-1 rounded-lg bg-slate-900/90 backdrop-blur-md text-[11px] text-sky-200 font-semibold border border-sky-400/50 shadow-xl flex items-center gap-1.5 whitespace-nowrap">
                <span class="w-2 h-2 rounded-full bg-sky-400 animate-pulse"></span>
                <span class="text-white">${asset.name}</span>
                <span class="text-sky-300 border-l border-slate-700 pl-1.5">${asset.subtitle || ''}</span>
              </div>
            </div>
          `
        } else {
          // Pump, Intake, Water Tower with Icon Badge
          const isIntake = asset.type === 'intake'
          const isTower = asset.type === 'tower'
          const isPump = asset.type === 'pump'

          // Determine ML Health Status for this pump
          const isSimulatedAbnormal = isPump && isPumpAbnormal && asset.id === 'PUMP_01'
          const isMLCritical = isPump && (asset.pumpState === 'TRIP' || asset.subtitle?.includes('Critical'))
          const isMLWarning = isPump && (isSimulatedAbnormal || asset.pumpState === 'WARNING' || asset.subtitle?.includes('Cavitation') || asset.subtitle?.includes('Warning'))

          let badgeColor = 'bg-emerald-600 border-emerald-300'
          let tagBorder = 'border-slate-700 bg-slate-900/90 text-white'
          let pingEffect = ''

          if (isIntake) {
            badgeColor = 'bg-cyan-600 border-cyan-300'
          } else if (isTower) {
            badgeColor = 'bg-blue-600 border-sky-300'
          } else if (isMLCritical) {
            badgeColor = 'bg-rose-600 border-rose-200 shadow-rose-500/50 ring-4 ring-rose-400/60'
            tagBorder = 'border-rose-500 bg-rose-950/95 text-rose-200'
            pingEffect = '<div class="w-10 h-10 rounded-full bg-rose-500/40 absolute animate-ping pointer-events-none"></div>'
          } else if (isMLWarning) {
            badgeColor = 'bg-amber-500 border-amber-200 shadow-amber-500/50 ring-2 ring-amber-300'
            tagBorder = 'border-amber-500 bg-amber-950/95 text-amber-200'
          }

          el.innerHTML = `
            <div class="relative flex flex-col items-center">
              <div class="px-2 py-0.5 rounded-md ${tagBorder} backdrop-blur-md text-[10px] font-bold whitespace-nowrap border shadow-xl flex items-center gap-1 mb-1">
                <span>${asset.name}</span>
                ${asset.subtitle ? `<span class="text-[9px] ${isMLCritical ? 'text-rose-300 font-bold' : isMLWarning ? 'text-amber-300 font-bold' : 'text-sky-300'} font-normal">· ${asset.subtitle}</span>` : ''}
              </div>
              <div class="w-8 h-8 rounded-full ${badgeColor} text-white flex items-center justify-center font-bold text-xs border-2 shadow-2xl animate-bounce">
                ${isIntake ? 'RW' : isTower ? 'WT' : 'P'}
              </div>
              ${pingEffect}
            </div>
          `
        }

        el.addEventListener('click', () => {
          let computedStatus: 'NORMAL' | 'WARNING' | 'CRITICAL' | 'RUN' = 'RUN'
          let computedState = asset.pumpState
          if (asset.type === 'pump') {
            const isSimulatedAbnormal = isPumpAbnormal && asset.id === 'PUMP_01'
            const isMLCritical = asset.pumpState === 'TRIP' || asset.subtitle?.includes('Critical')
            const isMLWarning = isSimulatedAbnormal || asset.pumpState === 'WARNING' || asset.subtitle?.includes('Cavitation') || asset.subtitle?.includes('Warning')

            if (isMLCritical) {
              computedStatus = 'CRITICAL'
              computedState = 'TRIP'
            } else if (isMLWarning) {
              computedStatus = 'WARNING'
              computedState = isSimulatedAbnormal ? 'TRIP' : 'WARNING'
            }
          }

          onSelectObject({
            id: asset.id,
            name: asset.name,
            nameEn: asset.id,
            type: asset.type === 'tower' ? 'tower' : asset.type === 'intake' ? 'intake' : 'pump',
            description: asset.description,
            status: computedStatus,
            flowRate: computedState === 'TRIP' ? 0.0 : asset.flowRate,
            pumpState: computedState,
            pressure: currentPressure,
            tankLevel: asset.tankLevel
          })
        })

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat(asset.position)
          .addTo(map)

        markersRef.current.push({
          marker,
          category: asset.category
        })
      })

      // 5. Burst / Leakage Alert Marker
      if (isPressureDrop || config.burstLocation) {
        const burstEl = document.createElement('div')
        burstEl.className = 'cursor-pointer'
        burstEl.innerHTML = `
          <div class="relative flex items-center justify-center animate-bounce">
            <span class="absolute -top-7 px-2.5 py-0.5 rounded-md bg-rose-950/95 text-[10px] text-rose-200 font-bold whitespace-nowrap border border-rose-500 shadow-2xl">
              🚨 แจ้งซ่อม OCS: ท่อประธานแตก
            </span>
            <div class="w-7 h-7 rounded-full bg-rose-600 text-white flex items-center justify-center font-bold text-xs border-2 border-white shadow-xl">
              !
            </div>
            <div class="w-10 h-10 rounded-full bg-rose-500/40 absolute animate-ping pointer-events-none"></div>
          </div>
        `

        burstEl.addEventListener('click', () => {
          onSelectObject({
            id: 'BURST_INCIDENT',
            name: 'จุดแจ้งซ่อม OCS: ท่อประธานแตกรั่ว',
            nameEn: 'Main Burst Incident',
            type: 'pipe',
            description: 'ระบบรับแจ้งท่อแตกฉุกเฉิน กปภ. แรงดันตกฮวบต่ำกว่า 2.0 bar',
            status: 'CRITICAL',
            flowRate: 78.8,
            pumpState: 'ALERT',
            pressure: currentPressure,
            tankLevel: 84.6
          })
        })

        const burstMarker = new maplibregl.Marker({ element: burstEl })
          .setLngLat(config.burstLocation)
          .addTo(map)

        markersRef.current.push({
          marker: burstMarker,
          category: 'burst'
        })
      }
    })

    return () => {
      markersRef.current.forEach(m => m.marker.remove())
      markersRef.current = []
      map.remove()
      mapRef.current = null
    }
  }, [province.nameTh, basemapStyle, isPressureDrop, isPumpAbnormal])

  // Toggle Layer Visibility dynamically
  useEffect(() => {
    const map = mapRef.current
    if (!map || !map.isStyleLoaded()) return

    // 1. Boundary Polygon
    if (map.getLayer('province-boundary-fill')) {
      map.setLayoutProperty(
        'province-boundary-fill',
        'visibility',
        showPolygon ? 'visible' : 'none'
      )
      map.setLayoutProperty(
        'province-boundary-line',
        'visibility',
        showPolygon ? 'visible' : 'none'
      )
    }

    // 2. Pipe network
    if (map.getLayer('pipes-line')) {
      map.setLayoutProperty(
        'pipes-line',
        'visibility',
        showPipes ? 'visible' : 'none'
      )
      map.setLayoutProperty(
        'pipes-glow',
        'visibility',
        showPipes ? 'visible' : 'none'
      )
    }

    // 3. DMA service zones
    if (map.getLayer('dma-zones-fill')) {
      map.setLayoutProperty(
        'dma-zones-fill',
        'visibility',
        showDMA ? 'visible' : 'none'
      )
      map.setLayoutProperty(
        'dma-zones-line',
        'visibility',
        showDMA ? 'visible' : 'none'
      )
    }

    // 4. Markers visibility (Sensors vs Buildings)
    markersRef.current.forEach(item => {
      const el = item.marker.getElement()
      if (item.category === 'sensors') {
        el.style.display = showSensors ? 'block' : 'none'
      } else if (item.category === 'buildings') {
        el.style.display = showBuildings ? 'block' : 'none'
      } else if (item.category === 'burst') {
        el.style.display = showPipes ? 'block' : 'none'
      }
    })
  }, [showPolygon, showPipes, showDMA, showSensors, showBuildings])

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col space-y-3">
      {/* 1. Header & Layer Toggles Bar (Matching User Image) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        {/* Layer Toggles Group */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Group Title: ชั้นข้อมูลแผนผัง / Map layers */}
          <div className="flex items-center gap-2 pr-3 border-r border-slate-200">
            <Layers className="w-5 h-5 text-blue-600" />
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-800 leading-none">ชั้นข้อมูลแผนผัง</span>
              <span className="text-[10px] text-slate-400 font-medium leading-tight">Map layers</span>
            </div>
          </div>

          {/* 4 Interactive Layer Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {/* 1. โครงข่าย */}
            <button
              onClick={() => setShowPipes(v => !v)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-xs ${
                showPipes
                  ? 'bg-sky-50 border-sky-300 text-sky-700 ring-2 ring-sky-200/60'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'
              }`}
            >
              <Network className="w-3.5 h-3.5 text-sky-600" />
              <span>โครงข่าย</span>
            </button>

            {/* 2. เซนเซอร์ */}
            <button
              onClick={() => setShowSensors(v => !v)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-xs ${
                showSensors
                  ? 'bg-sky-50 border-sky-300 text-sky-700 ring-2 ring-sky-200/60'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'
              }`}
            >
              <Radio className="w-3.5 h-3.5 text-sky-600" />
              <span>เซนเซอร์</span>
            </button>

            {/* 3. อาคาร */}
            <button
              onClick={() => setShowBuildings(v => !v)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-xs ${
                showBuildings
                  ? 'bg-sky-50 border-sky-300 text-sky-700 ring-2 ring-sky-200/60'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-sky-600" />
              <span>อาคาร</span>
            </button>

            {/* 4. พื้นที่บริการ */}
            <button
              onClick={() => setShowDMA(v => !v)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-xs ${
                showDMA
                  ? 'bg-sky-50 border-sky-300 text-sky-700 ring-2 ring-sky-200/60'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'
              }`}
            >
              <Box className="w-3.5 h-3.5 text-sky-600" />
              <span>พื้นที่บริการ</span>
            </button>
          </div>
        </div>

        {/* Right side: Live Data status + Basemap Switcher */}
        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          {/* Basemap Style Switcher (100% Free, No API Key, No Watermark) */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl text-xs font-semibold text-slate-600">
            <button
              onClick={() => setBasemapStyle('streets')}
              className={`px-2.5 py-1 rounded-lg transition ${
                basemapStyle === 'streets' ? 'bg-white text-blue-600 shadow-xs' : 'hover:text-slate-800'
              }`}
            >
              ถนน/แม่น้ำ
            </button>
            <button
              onClick={() => setBasemapStyle('terrain')}
              className={`px-2.5 py-1 rounded-lg transition ${
                basemapStyle === 'terrain' ? 'bg-white text-blue-600 shadow-xs' : 'hover:text-slate-800'
              }`}
            >
              ภูเขา/ภูมิประเทศ
            </button>
            <button
              onClick={() => setBasemapStyle('satellite')}
              className={`px-2.5 py-1 rounded-lg transition ${
                basemapStyle === 'satellite' ? 'bg-white text-blue-600 shadow-xs' : 'hover:text-slate-800'
              }`}
            >
              ดาวเทียม
            </button>
          </div>

          {/* ข้อมูลสด pill matching screenshot */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>ข้อมูลสด</span>
          </div>
        </div>
      </div>

      {/* Sub-header Context / Back to Thailand link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-500 gap-1 px-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onBackToThailand}
            className="text-blue-600 hover:text-blue-700 font-semibold underline underline-offset-2 flex items-center gap-1"
          >
            ← เลือกจังหวัดอื่น (ภาพรวมประเทศไทย)
          </button>
          <span>|</span>
          <span className="text-slate-700 font-medium">
            บริบทแผนที่จริง: {province.nameTh} · {config.lakeOrRiver} · {config.mountains}
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <button
            onClick={() => setShowPolygon(v => !v)}
            className={`hover:underline ${showPolygon ? 'text-blue-600 font-medium' : 'text-slate-400'}`}
          >
            {showPolygon ? 'ซ่อน Polygon จังหวัด' : 'แสดง Polygon จังหวัด'}
          </button>
          <span>·</span>
          <span>© OpenStreetMap · PWA GIS Digital Twin</span>
        </div>
      </div>

      {/* 2. MapLibre GL Interactive Map Container */}
      <div className="relative w-full h-[600px] bg-slate-100 rounded-2xl overflow-hidden border border-slate-300 shadow-inner">
        {/* Map Canvas Root */}
        <div ref={mapContainerRef} className="w-full h-full" />

        {/* Map Instructions Tag (Top Left) */}
        <div className="absolute top-3 left-3 z-10 bg-slate-900/80 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-slate-700 text-[11px] text-slate-200 shadow-lg flex items-center gap-2.5 pointer-events-none">
          <Navigation className="w-3.5 h-3.5 text-sky-400" />
          <span>ลากซ้าย: เลื่อนแผนที่ · ลากขวา: หมุน · Scroll: ซูม · คลิกที่ปั๊ม/ท่อเพื่อดู Telemetry</span>
        </div>

        {/* Floating Right Card: Supply & Demand with ML Forecast */}
        <div className="absolute top-3 right-3 z-10">
          <SupplyDemandCard
            provinceName={province.nameTh}
            isPressureDrop={isPressureDrop}
            isPumpAbnormal={isPumpAbnormal}
          />
        </div>

        {/* Map Controls (Zoom / Pitch / Reset) */}
        <div className="absolute bottom-4 right-4 z-10 flex flex-col gap-1.5 bg-white/90 backdrop-blur-md p-1.5 rounded-xl border border-slate-200 shadow-xl">
          <button
            onClick={() => mapRef.current?.zoomIn()}
            title="Zoom In"
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-700"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => mapRef.current?.zoomOut()}
            title="Zoom Out"
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-700"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              mapRef.current?.flyTo({
                center: config.center,
                zoom: config.zoom,
                pitch: 35,
                bearing: 15
              })
            }}
            title="Reset Perspective"
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-700"
          >
            <Compass className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
