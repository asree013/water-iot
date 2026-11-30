---
name: mnf-leak-and-burst-anomaly-detection
description: ตรวจจับน้ำรั่วใต้ดินและท่อแตกฉับพลันด้วยวิธี Minimum Night Flow (MNF) และ Machine Learning Anomaly Detection
---

# MNF Leak & Burst Anomaly Detection Module (`mnf_anomaly`)

โมดูลปัญญาประดิษฐ์ตรวจจับน้ำรั่วไหลใต้ดินและท่อแตกฉับพลันโดยใช้หลักการ **Minimum Night Flow (MNF)** ร่วมกับแบบจำลอง **Machine Learning Anomaly Detection (Isolation Forest & CUSUM Step Detection)** ตามข้อกำหนด TOR Tier 3 (ML Tier)

---

## 1. วัตถุประสงค์และหลักการทางวิศวกรรม (Engineering Concepts)

- **Minimum Night Flow (MNF):** การวิเคราะห์อัตราการไหลของน้ำประปาจ่ายเข้าโซน DMA ในช่วงเวลา 02:00 – 04:00 น. ซึ่งเป็นช่วงที่มีการใช้น้ำตามปกติของผู้บริโภค (Legitimate Night Consumption: LNC) ต่ำที่สุดในรอบวัน
- **การจำแนกประเภทความผิดปกติ (Anomaly Classification):**
  1. **Main Burst (ท่อแตกฉับพลัน):** ตรวจจับการพุ่งสูงขึ้นของอัตราการไหลฉับพลัน (Sudden Step Increase) ควบคู่กับแรงดันตกฮวบ (Pressure Drop $> 0.5$ bar) ตรวจจับด้วยอัลกอริทึม **CUSUM (Cumulative Sum)**
  2. **Background / Sub-main Leak (ท่อรั่วซึมสะสม):** ตรวจจับแนวโน้มการขยับขึ้นทีละน้อยของค่า MNF ติดต่อกันหลายคืน (Gradual Upward Drift) ตรวจจับด้วย **Statistical Z-Score & Isolation Forest**
- **การประเมินปริมาณน้ำสูญเสีย (Estimated Leak Volume: $m^3/h$):**
  $$\text{Leakage Flow} = \text{Actual MNF} - \text{Legitimate Night Consumption (LNC)}$$
  โดย LNC คำนวณจากจำนวนผู้ใช้น้ำในโซน ($2-4$ ลิตร/หลังคาเรือน/ชั่วโมง)
- **การส่งต่องานซ่อม (Integration with Leakage Incidents):**
  เมื่อระบบตรวจพบ Alert ในระดับ `BURST` หรือ `CONFIRMED_LEAK` จะสามารถสร้าง Ticket แจ้งเตือนไปยังทีมช่างสำรวจหาจุดรั่ว (Acoustic Leak Detection) ในโมดูล `leakage_incident` ได้ทันที

---

## 2. เกณฑ์การแจ้งเตือนความผิดปกติ (Alert Severity Thresholds)

| ระดับความรุนแรง | สภาพการณ์ที่ตรวจพบ | ค่า MNF เทียบกับ Baseline | แรงดันในท่อ | แอ็กชันที่ระบบแนะนำ |
| :--- | :--- | :--- | :--- | :--- |
| **NORMAL** | พฤติกรรมใช้น้ำปกติ | $\pm 10\%$ ของ Baseline | ปกติ ($\approx$ Target) | บันทึกสถิติตามรอบ |
| **SUSPECTED_LEAK** | เริ่มพบแนวโน้มไหลเพิ่มขึ้นช่วงกลางคืน | $+15\% \text{ ถึง } +30\%$ ต่อเนื่อง 2 คืน | ลดลงเล็กน้อย ($< 0.2$ bar) | เฝ้าระวังและมอนิเตอร์คืนถัดไป |
| **CONFIRMED_LEAK** | ยืนยันน้ำรั่วใต้ดินชัดเจน | $> +30\%$ ของ Baseline | ลดลง $0.2 - 0.4$ bar | ออกใบงานสำรวจหาจุดรั่ว (Step Test) |
| **BURST_ALARM** | ท่อประธานแตกฉับพลัน | พุ่งสูงฉับพลัน $> +50\%$ | ตกฮวบ $> 0.5$ bar | **วิกฤต:** ปิดวาล์วฉุกเฉินและส่งทีมซ่อมเร่งด่วน |

---

## 3. สถาปัตยกรรมข้อมูล (Data Flow Architecture)

```
[ SCADA Inflow & Pressure 02:00-04:00 ]
                  │
                  ▼
   [ python-etl/mnf_anomaly_model.py ]
   ├── Baseline MNF Estimation (7-day Rolling)
   ├── CUSUM Sudden Step Burst Detector
   └── Isolation Forest / Z-score Leak Detector
                  │
                  ├──> data/mnf_anomaly_summary.json
                  │
                  ▼ (Seeder / REST API)
    [ MySQL: t_mnf_records & t_mnf_alerts ]
                  │
                  ▼
     [ api/modules/mnf_anomaly/ ]
     ├── GET /api/v1/mnf/alerts (Active Alarms)
     ├── GET /api/v1/mnf/zone/:dma_code (Zone MNF Detail & Trend)
     └── GET /api/v1/mnf/summary (Overall Loss Summary)
```

---

## 4. โครงสร้างฐานข้อมูล (Database Schema)

### 4.1 ตารางบันทึกค่าการไหลกลางคืน: `t_mnf_records`
- `id`: PK, Auto Increment
- `dma_code`: รหัสโซน DMA (Index)
- `record_date`: วันที่บันทึก
- `measured_mnf_m3_h`: ค่าการไหลต่ำสุดที่วัดได้จริงช่วง 02:00-04:00 น.
- `baseline_mnf_m3_h`: ค่าฐานปกติของโซน
- `legitimate_night_consumption`: ปริมาณใช้น้ำจริงของผู้บริโภค
- `estimated_leakage_m3_h`: ปริมาณน้ำรั่วไหลส่วนเกิน
- `night_pressure_bar`: แรงดันเฉลี่ยช่วงกลางคืน
- `deviation_percent`: เปอร์เซ็นต์เบี่ยงเบนจาก Baseline
- `anomaly_score`: ค่าคะแนนความผิดปกติ (0.0 - 1.0)
- `status`: `NORMAL`, `SUSPECTED_LEAK`, `CONFIRMED_LEAK`, `BURST_ALARM`

### 4.2 ตารางแจ้งเตือนความผิดปกติ: `t_mnf_alerts`
- `id`: PK, Auto Increment
- `alert_id`: รหัสแจ้งเตือน เช่น `MNF-ALT-SK02-001`
- `dma_code`: รหัสโซน DMA
- `alert_type`: `SUDDEN_BURST`, `BACKGROUND_LEAK`, `PRESSURE_DROP`
- `severity`: `CRITICAL`, `HIGH`, `MEDIUM`, `LOW`
- `estimated_loss_rate_m3_h`: อัตราน้ำสูญเสียต่อชั่วโมง
- `recommended_action`: คำแนะนำการเข้าตรวจสอบจุดรั่ว
- `is_acknowledged`: สถานะรับทราบการแจ้งเตือน
- `created_at`: วันเวลาที่ตรวจพบ

---

## 5. รายการ API Endpoints (RESTful API)

- **`GET /api/v1/mnf/alerts`**: รายการแจ้งเตือนเหตุผิดปกติน้ำรั่ว/ท่อแตกที่ยังเปิดอยู่ (Active Alerts)
- **`GET /api/v1/mnf/zone/:dma_code`**: ข้อมูลประวัติ MNF, Baseline, อัตราน้ำสูญเสีย ($m^3/h$) และแรงดันกลางคืนเจาะจงโซน DMA
- **`GET /api/v1/mnf/summary`**: สถิติสรุปภาพรวมปริมาณน้ำสูญเสียจากการรั่วไหลทั้งระบบสำหรับ Executive Dashboard

### ตัวอย่าง Response (`GET /api/v1/mnf/zone/DMA-KN-01`):
```json
{
  "status": 200,
  "message": "Fetch Zone MNF Successfully",
  "data": {
    "id": 4,
    "dma_code": "DMA-KN-01",
    "dma_name": "โซนสะพานข้ามแม่น้ำแคว กาญจนบุรี",
    "record_date": "2026-11-25",
    "measured_mnf_m3_h": 62.4,
    "baseline_mnf_m3_h": 32.0,
    "legitimate_night_consumption": 14.16,
    "estimated_leakage_m3_h": 28.12,
    "estimated_leakage_m3_day": 674.9,
    "night_pressure_bar": 1.45,
    "target_pressure_bar": 2.2,
    "pressure_drop_bar": 0.75,
    "deviation_percent": 95.0,
    "anomaly_score": 0.96,
    "status": "BURST_ALARM",
    "severity": "CRITICAL",
    "alert_type": "SUDDEN_BURST",
    "alert_id": "MNF-ALT-DMAKN01-20261125",
    "recommended_action": "วิกฤตท่อประธานแตก: อัตราการไหลกลางคืนพุ่งสูง +95.0% และแรงดันตก 0.75 bar ส่งทีมตรวจสอบวาล์วหลักและจุดแตกฉุกเฉินทันที",
    "is_active_alert": true,
    "created_at": "2026-11-25T14:32:57Z"
  }
}
```

---

## 6. การทดสอบและการรับรอง (Verification)
- **Unit Test File:** `api/modules/mnf_anomaly/controller/mnf_test.go`
- **ครอบคลุม:**
  - Active Alerts ดึงรายการแจ้งเตือนที่ตรวจพบ (Burst ใน `DMA-KN-01`, Leak ใน `DMA-SK-02`)
  - Zone Detail และตรวจสอบ Pressure Drop $> 0.5$ bar สำหรับกรณี Burst
  - Summary ภาพรวมสถิติน้ำสูญเสีย ($m^3/h$ และ $m^3/day$)
  - Dynamic Fallback สำหรับโซนใหม่ (`DMA-03`)
- **สถานะ:** ทดสอบผ่าน 100% (`PASS: TestGetMNFAlertsAndZones_Success`)

