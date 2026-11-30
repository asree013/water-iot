import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Network,
  TrendingUp,
  Cpu,
  Bot,
  Database,
  CheckSquare,
  Droplet
} from 'lucide-react'

export const Sidebar: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const menuItems = [
    {
      id: 'overview',
      path: '/dashboard',
      label: 'ภาพรวม',
      sublabel: 'Overview',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'schematic',
      path: '/gis',
      label: 'แผนผังระบบ',
      sublabel: 'Schematic',
      icon: Network,
      badge: null
    },
    {
      id: 'forecast',
      path: '/forecast',
      label: 'พยากรณ์น้ำ AI',
      sublabel: 'Demand Forecast',
      icon: TrendingUp,
      badge: '24h/7d'
    },
    {
      id: 'predictive',
      path: '/predictive',
      label: 'บำรุงรักษา AI',
      sublabel: 'Predictive',
      icon: Cpu,
      badge: null
    },
    {
      id: 'chatbot',
      path: '/chatbot',
      label: 'ผู้ช่วย AI (Chatbot)',
      sublabel: 'AI Copilot (RAG)',
      icon: Bot,
      badge: 'RAG'
    },
    {
      id: 'data-dlq',
      path: '/data-dlq',
      label: 'ข้อมูล & DLQ',
      sublabel: 'Data & DLQ',
      icon: Database,
      badge: 'DLQ 82'
    },
    {
      id: 'evaluation',
      path: '/evaluation',
      label: 'เกณฑ์ประเมิน',
      sublabel: 'Evaluation',
      icon: CheckSquare,
      badge: null
    }
  ]

  const isItemActive = (path: string) => {
    if (path === '/dashboard') {
      return location.pathname === '/' || location.pathname === '/dashboard'
    }
    return location.pathname.startsWith(path)
  }

  return (
    <aside className="w-64 bg-[#1a56db] text-white flex flex-col justify-between shrink-0 select-none relative overflow-hidden shadow-lg">
      <div className="p-5 z-10">
        {/* Brand Header */}
        <div className="flex items-center gap-3 mb-8 cursor-pointer" onClick={() => navigate('/dashboard')}>
          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white shadow-inner">
            <Droplet className="w-6 h-6 fill-white text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight">การประปาส่วนภูมิภาค</h1>
            <p className="text-xs text-blue-200">PWA Operations Center</p>
          </div>
        </div>

        {/* Section Label */}
        <div className="text-[11px] font-medium text-blue-200/80 uppercase tracking-wider mb-3 px-2">
          เมนู · Menu
        </div>

        {/* Nav List */}
        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon
            const active = isItemActive(item.path)

            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left transition-all duration-150 ${
                  active
                    ? 'bg-white text-blue-700 shadow-md font-semibold'
                    : 'text-blue-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-blue-600' : 'text-blue-200'}`} />
                  <div className="truncate">
                    <div className="text-xs leading-none">{item.label}</div>
                    <div className={`text-[10px] mt-0.5 ${active ? 'text-blue-500' : 'text-blue-200/70'}`}>
                      {item.sublabel}
                    </div>
                  </div>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      active ? 'bg-red-500 text-white' : 'bg-red-500/90 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Decorative Water Tower Vector Illustration at bottom of sidebar */}
      <div className="relative p-4 z-10 pointer-events-none opacity-40">
        <svg viewBox="0 0 160 140" className="w-full h-auto text-white">
          <ellipse cx="80" cy="40" rx="42" ry="18" fill="currentColor" fillOpacity="0.4" />
          <path d="M 38 40 L 44 85 L 116 85 L 122 40 Z" fill="currentColor" fillOpacity="0.3" />
          <line x1="52" y1="85" x2="40" y2="135" stroke="currentColor" strokeWidth="4" />
          <line x1="108" y1="85" x2="120" y2="135" stroke="currentColor" strokeWidth="4" />
          <line x1="80" y1="85" x2="80" y2="135" stroke="currentColor" strokeWidth="3" />
          <line x1="43" y1="110" x2="117" y2="110" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="80" cy="22" r="4" fill="currentColor" />
        </svg>
      </div>
    </aside>
  )
}
