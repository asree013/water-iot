# Water IoT PWA (Frontend Application)

โปรเจกต์ Frontend สำหรับระบบบริหารจัดการน้ำประปาอัจฉริยะ (Water IoT Operations Dashboard) ตามข้อกำหนด TOR Presentation Tier (Tier 5)

---

## 1. Tech Stack & Packages ที่ติดตั้งแล้ว
- **Core Framework:** React 18 + TypeScript + Vite 6
- **Routing:** React Router DOM v6
- **State & Data Fetching:** TanStack React Query v5 + Axios
- **Styling:** Tailwind CSS + PostCSS + Autoprefixer + Lucide React (Icons) + `tailwind-merge` & `clsx` (shadcn/ui ready)
- **GIS / Interactive Map:** MapLibre GL
- **SCADA 2D Canvas:** Konva & React-Konva
- **Charts & Telemetry:** Recharts

---

## 2. โครงสร้างโฟลเดอร์ใน `src/`
```
pwa-app/
├── src/
│   ├── components/         # โฟลเดอร์สำหรับ UI Components (UI Widgets, Dialogs, Cards)
│   ├── pages/              # โฟลเดอร์สำหรับหน้าจอต่างๆ (Dashboard, SCADA, Map, Leakage, Pumps)
│   ├── services/
│   │   └── api.ts          # Axios Client พร้อมฟังก์ชันเรียก Go API ครบทุก Endpoint
│   ├── types/
│   │   └── index.ts        # TypeScript Type Definitions (DMA, Pipe, Leakage, Forecast, Pump, MNF)
│   ├── lib/
│   │   └── utils.ts        # Helper Function `cn()` สำหรับ Tailwind Merge
│   ├── App.tsx             # Root Application Shell
│   ├── main.tsx            # App Entrypoint + React Query Provider + Router
│   ├── index.css           # Tailwind Directives + Dark Mode Theme Variables
│   └── vite-env.d.ts       # Vite Environment Types
├── .env                    # VITE_API_URL=http://localhost:8080/api/v1
├── tailwind.config.js      # Tailwind Config รองรับ Dark Theme
└── vite.config.ts          # Path Alias `@` -> `src/`
```

---

## 3. คำสั่งการทำงาน
```bash
# รัน Development Server (http://localhost:5173)
npm run dev

# Build สำหรับ Production
npm run build

# Preview Production Build
npm run preview
```
