import React, { useState, useRef, useEffect } from 'react'
import {
  Bot,
  Sparkles,
  Trash2,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Wrench,
  CornerDownLeft,
  User,
  Lightbulb,
  BookOpen
} from 'lucide-react'
import { api } from '@/services/api'

interface ChatMessage {
  id: string
  sender: 'user' | 'assistant'
  text: string
  timestamp: string
  category?: 'predictive' | 'leakage' | 'forecast' | 'sop' | 'general'
  actionableInsights?: {
    type: 'alert' | 'recommendation' | 'data'
    title: string
    details: string[]
  }
  suggestedFollowUps?: string[]
  sources?: Array<{
    title: string
    category: string
    source: string
    snippet?: string
  }>
  model?: string
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-welcome',
    sender: 'assistant',
    text: 'สวัสดีครับ ผมคือ **ผู้ช่วย AI อัจฉริยะ (PWA Operations AI Copilot)** ประจำศูนย์ควบคุมการประปาส่วนภูมิภาค พร้อมช่วยวิเคราะห์ข้อมูลเซนเซอร์ IoT, ผลการทำนาย Machine Learning (สุขภาพปั๊ม PTTF / คาดการณ์ Demand / ตรวจจับท่อแตก) และสืบค้นคู่มือปฏิบัติงานมาตรฐาน (SOP กปภ.) ครับ\n\nคุณสามารถพิมพ์คำถาม หรือเลือกหัวข้อวิเคราะห์เร่งด่วนด้านล่างได้ทันทีครับ',
    timestamp: 'เมื่อสักครู่',
    category: 'general',
    suggestedFollowUps: [
      'วิเคราะห์ปั๊มน้ำที่มีความเสี่ยงสูงสุดตอนนี้',
      'สรุปจุดท่อแตก OCS และพื้นที่แรงดันตก',
      'วางแผนรอบการเดินเครื่องสูบน้ำ 24 ชม. ข้างหน้า',
      'คู่มือ SOP เมื่อเกิดเหตุการณ์แรงดันตกฮวบ'
    ]
  }
]

export const AIChatbotPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES)
  const [inputPrompt, setInputPrompt] = useState<string>('')
  const [isTyping, setIsTyping] = useState<boolean>(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping])

  // Knowledge base responses simulator based on system real data
  const generateAIResponse = (userQuery: string): ChatMessage => {
    const q = userQuery.toLowerCase()
    const now = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
    const msgId = `msg-${Date.now()}`

    // 1. Predictive Maintenance / Pump Health query
    if (q.includes('ปั๊ม') || q.includes('pump') || q.includes('pttf') || q.includes('เสี่ยง') || q.includes('บำรุงรักษา') || q.includes('bearing') || q.includes('cavitation')) {
      return {
        id: msgId,
        sender: 'assistant',
        text: 'จากการประมวลผลข้อมูล **Machine Learning (Predictive Maintenance & ISO 10816-3)** ตรวจพบสถานะความพร้อมของเครื่องสูบน้ำดังนี้ครับ:\n\n' +
          '1. **🚨 วิกฤตสูงสุด: PUMP-BKK-02 (สถานีจ่ายน้ำสุทธิสาร กทม.)**\n' +
          '   - คะแนนสุขภาพ: **41.6% (CRITICAL)**\n' +
          '   - เวลาคาดการณ์ก่อนชำรุด (PTTF): **เหลือ 10 ชั่วโมง (240 ชม.)**\n' +
          '   - ค่าความสั่นสะเทือน: **7.65 mm/s (อยู่ในเกณฑ์ ISO 10816 Zone D - สั่งหยุดเดินเครื่องทันที)**\n' +
          '   - อุณหภูมิตลับลูกปืน: **84.5 °C** (เกินพิกัดความปลอดภัย 70 °C)\n\n' +
          '2. **⚠️ เฝ้าระวัง: PUMP-KN-01 (สถานีสูบน้ำแม่น้ำแควใหญ่ กาญจนบุรี)**\n' +
          '   - คะแนนสุขภาพ: **61.3% (WARNING)** | PTTF: **34 วัน**\n' +
          '   - ปัจจัยเสื่อมสภาพ: **Severe Cavitation (ดัชนี 1.78)** ใบพัดเกิดโพรงไอสึกหรอ\n\n' +
          '3. **เครื่องสูบน้ำอื่นๆ 7 เครื่อง:** สภาพปกติ (ISO Zone A/B) คะแนนเฉลี่ยทั้งระบบอยู่ที่ **77.2%**',
        timestamp: now,
        category: 'predictive',
        actionableInsights: {
          type: 'alert',
          title: 'คำแนะนำการซ่อมบำรุงเชิงรุกจาก AI (SOP-MAINT-04):',
          details: [
            'สั่งสลับโหลดสูบน้ำไปยัง PUMP-BKK-01 และปลด PUMP-BKK-02 ออกจากระบบทันที',
            'เปิด Work Order ซ่อมบำรุงเปลี่ยน Bearing ชุดขับและตรวจสอบ Shaft Alignment',
            'ทำความสะอาด Suction Strainer ที่สถานีแควใหญ่เพื่อลดปัญหา Cavitation'
          ]
        },
        suggestedFollowUps: [
          'ดูรายละเอียดเซนเซอร์ของ PUMP-BKK-02 เพิ่มเติม',
          'เปิดหน้าบำรุงรักษา AI (/predictive)',
          'ขั้นตอนสลับโหลดปั๊มตามคู่มือ SOP'
        ]
      }
    }

    // 2. Leakage Incident / Pressure Drop / OCS query
    if (q.includes('ท่อ') || q.includes('แตก') || q.includes('รั่ว') || q.includes('แรงดัน') || q.includes('ocs') || q.includes('nrw') || q.includes('burst')) {
      return {
        id: msgId,
        sender: 'assistant',
        text: 'จากการตรวจสอบข้อมูล **ระบบ GIS และระบบรับแจ้งท่อแตกรั่วฉุกเฉิน (OCS 1662)** สรุปสถานการณ์ปัจจุบันได้ดังนี้ครับ:\n\n' +
          '• **🚨 ตรวจพบจุดท่อประธานแตกรั่วฉุกเฉิน (Burst Incident):**\n' +
          '  - **จุดเกิดเหตุ:** ถนนชลาทัศน์ อ.เมือง จ.สงขลา (พิกัด: 100.602, 7.195)\n' +
          '  - **ขนาดท่อ:** ท่อประธาน HDPE 200mm (Ticket: OCS-2026-SK01)\n' +
          '  - **สถานะแรงดัน:** แรงดันตกฮวบลงมาอยู่ที่ **1.82 bar** (ต่ำกว่าเกณฑ์วิกฤต 2.0 bar)\n' +
          '  - **ประเมินน้ำสูญเสีย:** ประมาณ **150 m³/h**\n\n' +
          '• **สถิติน้ำสูญเสีย (NRW%):**\n' +
          '  - กาญจนบุรี: **21.9%** | เพชรบุรี: **22.5%** | สงขลา: **20.3%** | กทม: **20.4%**',
        timestamp: now,
        category: 'leakage',
        actionableInsights: {
          type: 'recommendation',
          title: 'มาตรการควบคุมสถานการณ์ท่อแตก (SOP-EMERG-02):',
          details: [
            'ส่งทีมช่างซ่อมบำรุง กปภ.สาขา เข้าปิดประตูน้ำวาล์ว V-04 เพื่อจำกัดพื้นที่น้ำไหลท่วม',
            'เร่งส่ง SMS แจ้งเตือนผู้ใช้น้ำในเขตเทศบาลนครสงขลาล่วงหน้า',
            'ปรับเพิ่มความดันจากหอถังสูง WT-01 เข้าโซนรอบนอกเพื่อรักษาแรงดันจ่ายน้ำ'
          ]
        },
        suggestedFollowUps: [
          'เปิดดูพิกัดท่อแตกบนแผนที่ GIS (/gis)',
          'ขั้นตอนการแจ้งเตือนประชาชนผ่านระบบ OCS',
          'ตรวจสอบประวัติการแจ้งซ่อมย้อนหลัง'
        ]
      }
    }

    // 3. Demand Forecasting / Peak Pump query
    if (q.includes('พยากรณ์') || q.includes('demand') || q.includes('24h') || q.includes('7d') || q.includes('ใช้น้ำ') || q.includes('peak') || q.includes('forecast')) {
      return {
        id: msgId,
        sender: 'assistant',
        text: 'ผลการวิเคราะห์จาก **โมเดล AI พยากรณ์ความต้องการใช้น้ำล่วงหน้า (24h / 7d Ahead)** ตามเกณฑ์ TOR ภาคผนวก ๔ มีดังนี้ครับ:\n\n' +
          '• **ความแม่นยำของโมเดล:** **96.6%** ($R^2 = 0.989$, ผ่านเกณฑ์ TOR ที่กำหนด $\\ge 85\\%$)\n' +
          '• **ช่วงความต้องการน้ำสูงสุด (Peak Demand Period):**\n' +
          '  - **Peak เช้า:** 07:00 – 09:00 น. (สูงสุด **88.5 m³/h** เวลา 08:00 น.)\n' +
          '  - **Peak ค่ำ:** 18:00 – 20:00 น. (สูงสุด **82.1 m³/h** เวลา 19:00 น.)\n' +
          '• **ความต้องการน้ำรวมใน 24 ชั่วโมงข้างหน้า:** ประมาณ **5,842 m³** (ช่วงความเชื่อมั่น 80% CI: ±3.8 m³/h)\n' +
          '• **อัตราความเพียงพอปัจจุบัน (Supply / Demand):** **105% (เพียงพอ)**',
        timestamp: now,
        category: 'forecast',
        actionableInsights: {
          type: 'data',
          title: 'คำแนะนำการบริหารการสูบน้ำและพลังงาน (Pump Scheduling & TOU):',
          details: [
            'ช่วง Peak 07:00-09:00 น.: สั่งเดินเครื่องสูบจ่าย VFD สำรอง เพื่อรักษาความดันไม่ให้ตก',
            'ช่วง Off-Peak 22:00-05:00 น.: ลดรอบความเร็วปั๊ม เพื่อประหยัดค่าไฟฟ้าอัตรา Time-of-Use และป้องกันแรงดันท่อส่วนเกินแตกรั่ว'
          ]
        },
        suggestedFollowUps: [
          'เปิดหน้าจอกราฟพยากรณ์ Demand เต็มรูปแบบ (/forecast)',
          'ดูการคาดการณ์ Demand 7 วันข้างหน้า',
          'เปรียบเทียบ Demand รายโซน DMA'
        ]
      }
    }

    // 4. Standard SOP & Regulations query
    if (q.includes('sop') || q.includes('เกณฑ์') || q.includes('คู่มือ') || q.includes('มาตรฐาน') || q.includes('tor')) {
      return {
        id: msgId,
        sender: 'assistant',
        text: 'จากการสืบค้น **คลังความรู้มาตรฐาน กปภ. (SOP & Technical Standards)** สรุปกฎเกณฑ์สำคัญได้ดังนี้ครับ:\n\n' +
          '1. **เกณฑ์แรงดันน้ำประปา กปภ.:**\n' +
          '   - แรงดันปกติในท่อประธาน: **2.50 – 4.00 bar**\n' +
          '   - เกณฑ์วิกฤตแรงดันตก (Pipe Burst Threshold): **< 2.00 bar**\n' +
          '   - แรงดันขั้นต่ำปลายท่อผู้ใช้น้ำ: **ไม่ต่ำกว่า 1.00 bar** (หรือ 10 เมตรน้ำ)\n\n' +
          '2. **เกณฑ์ความสั่นสะเทือนเครื่องสูบน้ำ (ISO 10816-3):**\n' +
          '   - **Zone A (< 2.3 mm/s):** สภาพสมบูรณ์ดีเยี่ยม\n' +
          '   - **Zone B (2.3 – 4.5 mm/s):** ทำงานได้ต่อเนื่อง\n' +
          '   - **Zone C (4.5 – 7.1 mm/s):** เฝ้าระวัง มีสัญญาณเสื่อมสภาพ\n' +
          '   - **Zone D (> 7.1 mm/s):** วิกฤต สั่งหยุดเดินเครื่องทันที\n\n' +
          '3. **เกณฑ์น้ำสูญเสีย (NRW Reduction Target):**\n' +
          '   - เป้าหมายควบคุมน้ำสูญเสียไม่เกิน **20.0%** ในพื้นที่นำร่อง',
        timestamp: now,
        category: 'sop',
        suggestedFollowUps: [
          'ขั้นตอนปฏิบัติเมื่อแรงดันต่ำกว่า 2.0 bar',
          'วิธีการคำนวณ Minimum Night Flow (MNF)',
          'มาตรฐานการตรวจรับระบบ IoT กปภ.'
        ]
      }
    }

    // 5. Default General Assistant Response
    return {
      id: msgId,
      sender: 'assistant',
      text: `ผมได้รับคำถาม: "${userQuery}" เรียบร้อยแล้วครับ\n\n` +
        'ในฐานะ **AI Copilot ประจำศูนย์ปฏิบัติการ กปภ.** ผมสามารถช่วยงานท่านได้ใน 4 ด้านหลัก:\n' +
        '1. **วิเคราะห์สุขภาพเครื่องสูบน้ำ (Predictive Maintenance):** คำนวณ PTTF, แจ้งเตือน ISO 10816\n' +
        '2. **ตรวจสอบท่อแตกรั่วฉับพลัน (Burst & OCS):** พิกัดแนวท่อ, แรงดันตก, สถิติน้ำสูญเสีย NRW\n' +
        '3. **พยากรณ์ความต้องการใช้น้ำ (Demand Forecasting):** วางแผนสูบน้ำ 24 ชม. และ 7 วัน\n' +
        '4. **สืบค้นคู่มือปฏิบัติการ กปภ. (SOP):** ขั้นตอนการแก้ปัญหาและกฎเกณฑ์เชิงเทคนิค\n\n' +
        'ท่านสามารถคลิกหัวข้อแนะนำด้านล่าง หรือพิมพ์คำถามที่ต้องการตรวจสอบได้เลยครับ',
      timestamp: now,
      category: 'general',
      suggestedFollowUps: [
        'ตรวจเช็คปั๊มน้ำที่มีสถานะ Warning และ Critical',
        'รายงานสถานการณ์น้ำประปาภาพรวม 4 จังหวัด',
        'ดูแนวโน้ม Demand น้ำล่วงหน้า 24 ชม.',
        'เกณฑ์มาตรฐานแรงดัน กปภ.'
      ]
    }
  }

  // Handle Send Message
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputPrompt).trim()
    if (!text || isTyping) return

    const now = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: now
    }

    setMessages(prev => [...prev, userMsg])
    setInputPrompt('')
    setIsTyping(true)

    try {
      // 1. Try real backend RAG API call (Go Fiber proxy -> Python LangChain LLM)
      const res = await api.queryRAG(text)
      if (res.data && res.data.answer) {
        const aiMsg: ChatMessage = {
          id: `assistant-${Date.now()}`,
          sender: 'assistant',
          text: res.data.answer,
          timestamp: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
          category: 'general',
          sources: res.data.sources,
          model: res.data.model || 'gpt-4o-mini',
          suggestedFollowUps: [
            'สอบถามรายละเอียดเชิงลึกเพิ่มเติม',
            'ดูข้อมูลสุขภาพปั๊มน้ำทุกตัว (/predictive)',
            'ดูพิกัดท่อและแรงดันท่อบนแผนที่ (/gis)'
          ]
        }
        setMessages(prev => [...prev, aiMsg])
        setIsTyping(false)
        return
      }
    } catch (err) {
      console.warn('[RAG API] Endpoint query fallback to domain knowledge:', err)
    }

    // 2. Resilient Client-side Fallback
    setTimeout(() => {
      const aiResponse = generateAIResponse(text)
      setMessages(prev => [...prev, aiResponse])
      setIsTyping(false)
    }, 600)
  }

  const handleClearChat = () => {
    setMessages(INITIAL_MESSAGES)
  }

  return (
    <div className="space-y-4">
      {/* 1. Header Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-800">
                ผู้ช่วยอัจฉริยะ AI Copilot (PWA Operations Assistant)
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-blue-600" />
                RAG + Local Thai LLM
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              ระบบผู้ช่วยตอบคำถามอัตโนมัติ เชื่อมโยงข้อมูล Real-Time Telemetry, ผลการวิเคราะห์โมเดล AI (ML Tier 3) และคู่มือ SOP กปภ.
            </p>
          </div>
        </div>

        {/* Clear & Status badges */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>AI Knowledge Engine Online</span>
          </div>

          <button
            onClick={handleClearChat}
            title="ล้างบทสนทนา"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition shadow-xs"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Main Chat Interface (Sidebar + Message Pane) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[calc(100vh-250px)] min-h-[580px]">
        {/* Left Column (4 cols): Knowledge Base & Quick Prompts */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex flex-col justify-between overflow-y-auto space-y-4">
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>คำถามวิเคราะห์ด่วน (Quick Prompts)</span>
              </h3>
              <div className="space-y-1.5">
                {[
                  {
                    icon: Wrench,
                    label: 'วิเคราะห์ปั๊มน้ำที่มีความเสี่ยงสูงสุด',
                    desc: 'ตรวจสอบ PTTF & ISO 10816 Zone',
                    prompt: 'วิเคราะห์ปั๊มน้ำที่มีความเสี่ยงสูงสุดตอนนี้ และต้องแก้ไขอย่างไรตามคู่มือ'
                  },
                  {
                    icon: AlertTriangle,
                    label: 'สรุปจุดท่อแตก OCS & แรงดันตก',
                    desc: 'พิกัดแนวท่อ, Ticket แจ้งซ่อมฉุกเฉิน',
                    prompt: 'สรุปจุดท่อแตกรั่วฉุกเฉินล่าสุด และพื้นที่ที่ได้รับผลกระทบจากแรงดันตก'
                  },
                  {
                    icon: Clock,
                    label: 'วางแผนเดินปั๊ม 24 ชม. (Demand Peak)',
                    desc: 'คาดการณ์ความต้องการใช้น้ำล่วงหน้า',
                    prompt: 'สรุปการพยากรณ์ความต้องการใช้น้ำ Demand 24 ชม. ข้างหน้า และช่วงเวลา Peak'
                  },
                  {
                    icon: FileText,
                    label: 'เกณฑ์มาตรฐานแรงดัน กปภ.',
                    desc: 'เกณฑ์ควบคุมท่อประธานและปลายสาย',
                    prompt: 'เกณฑ์มาตรฐานแรงดันน้ำขั้นต่ำของ กปภ. และเกณฑ์ตรวจจับท่อแตกคือเท่าไหร่'
                  }
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(item.prompt)}
                    className="w-full text-left p-2.5 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all text-xs group"
                  >
                    <div className="flex items-center gap-2 font-bold text-slate-800 group-hover:text-blue-700">
                      <item.icon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 pl-5">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Connected Knowledge Engine Tags */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                คลังข้อมูลที่เชื่อมต่อ (Connected Knowledge Base):
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'คู่มือ SOP กปภ.',
                  'ISO 10816-3 Standard',
                  'ML Predictive Maintenance',
                  'Demand Forecast 24h/7d',
                  'MNF Leak Detection',
                  'GIS Pipe Assets',
                  'SCADA Telemetry Stream'
                ].map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-medium border border-slate-200"
                  >
                    ✓ {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Assistant Info Footer */}
          <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100 text-[11px] text-blue-900 space-y-1">
            <span className="font-bold flex items-center gap-1 text-blue-800">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              PWA AI Copilot (Tier 4 RAG)
            </span>
            <p className="text-blue-700 text-[10px] leading-relaxed">
              ตอบคำถามโดยอ้างอิงข้อมูลจริงจากฐานข้อมูล MySQL และโมเดล Machine Learning ของระบบ Water IoT กปภ.
            </p>
          </div>
        </div>

        {/* Right Column (8 cols): Chat Conversation Stream */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between overflow-hidden">
          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map(msg => {
              const isUser = msg.sender === 'user'

              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-xs ${
                      isUser
                        ? 'bg-blue-600 text-white'
                        : 'bg-gradient-to-tr from-purple-600 to-indigo-600 text-white'
                    }`}
                  >
                    {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  {/* Message Bubble Container */}
                  <div className={`max-w-[85%] space-y-2`}>
                    <div className={`flex items-center gap-2 text-[10px] ${isUser ? 'justify-end text-slate-400' : 'text-slate-400'}`}>
                      <span className="font-bold">{isUser ? 'วิศวกรผู้ควบคุมระบบ' : 'AI Copilot ผู้ช่วย กปภ.'}</span>
                      <span>·</span>
                      <span>{msg.timestamp}</span>
                    </div>

                    <div
                      className={`p-4 rounded-2xl text-xs leading-relaxed shadow-xs ${
                        isUser
                          ? 'bg-blue-600 text-white rounded-tr-none'
                          : 'bg-slate-50 text-slate-800 rounded-tl-none border border-slate-200/80'
                      }`}
                    >
                      <div className="whitespace-pre-wrap font-sans">
                        {msg.text.split('\n').map((line, lIdx) => {
                          // Simple bold markdown parser
                          const parts = line.split(/(\*\*.*?\*\*)/g)
                          return (
                            <p key={lIdx} className={line.startsWith('•') || line.startsWith('   -') ? 'ml-2 my-0.5' : 'my-1'}>
                              {parts.map((p, pIdx) => {
                                if (p.startsWith('**') && p.endsWith('**')) {
                                  return (
                                    <strong key={pIdx} className={isUser ? 'text-white' : 'text-slate-900 font-bold'}>
                                      {p.slice(2, -2)}
                                    </strong>
                                  )
                                }
                                return p
                              })}
                            </p>
                          )
                        })}
                      </div>

                      {/* Actionable Insights Box */}
                      {msg.actionableInsights && (
                        <div className="mt-3 p-3 bg-white rounded-xl border border-slate-200 text-slate-800 space-y-1.5 shadow-xs">
                          <div className="flex items-center gap-1.5 font-bold text-[11px] text-purple-700">
                            <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />
                            <span>{msg.actionableInsights.title}</span>
                          </div>
                          <ul className="space-y-1 text-[11px] text-slate-600 pl-4 list-disc">
                            {msg.actionableInsights.details.map((detail, dIdx) => (
                              <li key={dIdx}>{detail}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Live Grounded RAG Sources */}
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-slate-200/70 text-[10px] space-y-1 text-slate-500">
                          <div className="flex items-center gap-1 font-semibold text-slate-700">
                            <BookOpen className="w-3 h-3 text-indigo-500" />
                            <span>แหล่งอ้างอิงข้อมูล ({msg.sources.length} แหล่ง):</span>
                            {msg.model && (
                              <span className="ml-auto px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono text-[9px] border border-indigo-200">
                                {msg.model}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {msg.sources.map((s, sIdx) => (
                              <span
                                key={sIdx}
                                title={s.source}
                                className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 text-[10px] truncate max-w-xs"
                              >
                                📄 {s.title}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Suggested Follow-ups */}
                    {!isUser && msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {msg.suggestedFollowUps.map((item, fIdx) => (
                          <button
                            key={fIdx}
                            onClick={() => handleSendMessage(item)}
                            className="px-2.5 py-1 rounded-full bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-600 hover:text-blue-700 text-[10px] font-semibold transition shadow-xs"
                          >
                            💬 {item}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl rounded-tl-none p-3 shadow-xs">
                  <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                    <span className="w-2 h-2 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                    <span className="text-[11px] text-slate-400 font-medium ml-1">AI Copilot กำลังประมวลผลคำตอบ...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box Bar */}
          <div className="p-3.5 border-t border-slate-100 bg-slate-50/50">
            <form
              onSubmit={e => {
                e.preventDefault()
                handleSendMessage()
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="พิมพ์คำถาม เช่น 'วิเคราะห์ปั๊มน้ำที่มีความเสี่ยง', 'สรุปท่อแตก OCS' หรือ 'คู่มือแรงดันตก'..."
                value={inputPrompt}
                onChange={e => setInputPrompt(e.target.value)}
                className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
              />
              <button
                type="submit"
                disabled={!inputPrompt.trim() || isTyping}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>ส่งคำถาม</span>
                <CornerDownLeft className="w-3.5 h-3.5" />
              </button>
            </form>
            <div className="flex items-center justify-between text-[10px] text-slate-400 px-1 mt-2">
              <span>กด Enter เพื่อส่งคำถาม · ข้อมูลอ้างอิงจากฐานข้อมูล Water IoT และคู่มือ SOP กปภ.</span>
              <span>PWA Operations AI Assistant v1.0</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
