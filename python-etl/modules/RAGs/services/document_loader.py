"""
document_loader.py
Loads domain knowledge (SOP markdown files) and live ML telemetry (JSON summaries)
into LangChain Document objects ready for vector embedding and retrieval.
"""

import os
import json
from pathlib import Path
from typing import List, Dict, Any
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter


class WaterDocumentLoader:
    def __init__(self, data_dir: str, docs_dir: str):
        self.data_dir = Path(data_dir)
        self.docs_dir = Path(docs_dir)
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=700,
            chunk_overlap=100,
            separators=["\n## ", "\n### ", "\n\n", "\n", " ", ""]
        )

    def load_all(self) -> List[Document]:
        """Loads all documentation and live ML telemetry into chunked LangChain Documents"""
        docs: List[Document] = []
        docs.extend(self._load_skill_docs())
        docs.extend(self._load_pump_telemetry())
        docs.extend(self._load_mnf_telemetry())
        docs.extend(self._load_demand_forecast_telemetry())
        docs.extend(self._load_model_accuracy_telemetry())
        return docs

    def _load_skill_docs(self) -> List[Document]:
        """Loads and chunks all markdown documentation from doc/skill"""
        skill_docs: List[Document] = []
        if not self.docs_dir.exists():
            return skill_docs

        for skill_file in self.docs_dir.rglob("*.md"):
            try:
                with open(skill_file, "r", encoding="utf-8") as f:
                    content = f.read()

                parent_module = skill_file.parent.name
                metadata = {
                    "source": str(skill_file),
                    "category": "SOP_STANDARD",
                    "module": parent_module,
                    "title": f"เอกสารมาตรฐาน/SOP {parent_module}"
                }
                
                # Split markdown into chunks
                chunks = self.text_splitter.create_documents(
                    texts=[content],
                    metadatas=[metadata]
                )
                skill_docs.extend(chunks)
            except Exception as e:
                print(f"[Loader Warning] Could not read {skill_file}: {e}")

        return skill_docs

    def _load_pump_telemetry(self) -> List[Document]:
        """Loads live Pump Health & PTTF evaluation results"""
        file_path = self.data_dir / "pump_health_summary.json"
        if not file_path.exists():
            return []

        docs: List[Document] = []
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                data = json.load(f)

            # 1. Fleet Overview Document
            overview_text = (
                f"=== สรุปภาพรวมสถานะเครื่องสูบน้ำ (Fleet Overview) ===\n"
                f"จำนวนปั๊มทั้งหมด: {data.get('total_pumps', 0)} เครื่อง\n"
                f"คะแนนสุขภาพเฉลี่ย: {data.get('avg_health_score', 0):.1f}%\n"
                f"สถานะวิกฤต (CRITICAL): {data.get('critical_pumps_count', 0)} เครื่อง\n"
                f"สถานะเตือนภัย (WARNING): {data.get('warning_pumps_count', 0)} เครื่อง\n"
                f"สถานะปกติ (HEALTHY/EXCELLENT): {data.get('healthy_pumps_count', 0)} เครื่อง\n"
                f"ต้องการการซ่อมบำรุงด่วน: {'ใช่ (เร่งด่วน)' if data.get('urgent_action_required') else 'ไม่ใช่'}\n"
                f"อัปเดตล่าสุด: {data.get('generated_at', 'N/A')}\n"
            )
            docs.append(Document(
                page_content=overview_text,
                metadata={"source": "pump_health_summary.json", "category": "PUMP_SUMMARY", "title": "ภาพรวมเครื่องสูบน้ำ"}
            ))

            # 2. Individual Pump Documents
            pumps = data.get("pumps", {})
            for pump_id, p in pumps.items():
                pump_text = (
                    f"=== ข้อมูลสุขภาพเครื่องสูบน้ำ: {pump_id} ===\n"
                    f"ชื่อเครื่องสูบ: {p.get('pump_name', 'N/A')}\n"
                    f"สถานี: {p.get('station_name', 'N/A')} (โซน: {p.get('dma_code', 'N/A')})\n"
                    f"สถานะปัจจุบัน: {p.get('status', 'N/A')}\n"
                    f"ระดับสุขภาพ (Health Status): {p.get('health_status', 'N/A')} ({p.get('health_score', 0):.1f}%)\n"
                    f"เวลาคาดการณ์ก่อนชำรุด (PTTF): {p.get('pttf_days', 0)} วัน ({p.get('pttf_hours', 0)} ชม.)\n"
                    f"ระดับความเสี่ยง: {p.get('failure_risk', 'N/A')}\n"
                    f"ความน่าจะเป็นลูกปืนชำรุด (Bearing Defect): {p.get('bearing_defect_probability', 0)*100:.1f}%\n"
                    f"ความเสี่ยง Cavitation: {p.get('cavitation_risk', 'N/A')}\n"
                    f"ความสั่นสะเทือน (Vibration RMS): {p.get('vibration_rms_mm_s', 0):.2f} mm/s (เกณฑ์ ISO 10816-3 Warning > 4.5 mm/s, Danger > 7.1 mm/s)\n"
                    f"อุณหภูมิแบริ่ง: {p.get('bearing_temp_c', 0):.1f} °C\n"
                    f"อัตราการเสื่อมสภาพ: {p.get('degradation_trend', 'N/A')}\n"
                    f"คำแนะนำการซ่อมบำรุง: {p.get('maintenance_recommendation', 'N/A')}\n"
                )
                docs.append(Document(
                    page_content=pump_text,
                    metadata={
                        "source": "pump_health_summary.json",
                        "category": "PUMP_HEALTH",
                        "pump_id": pump_id,
                        "dma_code": p.get("dma_code", ""),
                        "title": f"รายงานสุขภาพ {pump_id}"
                    }
                ))
        except Exception as e:
            print(f"[Loader Warning] Could not parse pump health summary: {e}")

        return docs

    def _load_mnf_telemetry(self) -> List[Document]:
        """Loads Minimum Night Flow (MNF) and Pipe Burst/Leak detection results"""
        file_path = self.data_dir / "mnf_anomaly_summary.json"
        if not file_path.exists():
            return []

        docs: List[Document] = []
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                data = json.load(f)

            # 1. MNF Overview
            overview_text = (
                f"=== สรุปภาพรวมการตรวจจับน้ำรั่วไหลใต้ดินและท่อแตก (MNF Anomaly) ===\n"
                f"จำนวนโซนที่ติดตาม: {data.get('total_zones_monitored', 0)} DMA\n"
                f"การแจ้งเตือนที่ยังทำงานอยู่: {data.get('active_alerts_count', 0)} รายการ\n"
                f"เหตุท่อแตกฉับพลัน (Burst): {data.get('burst_count', 0)} แห่ง\n"
                f"เหตุน้ำรั่วไหลใต้ดิน (Confirmed Leak): {data.get('leak_count', 0)} แห่ง\n"
                f"โซนต้องสงสัย (Suspected): {data.get('suspected_count', 0)} แห่ง\n"
                f"โซนปกติ (Normal): {data.get('normal_count', 0)} แห่ง\n"
                f"อัตราการสูญเสียน้ำรวม: {data.get('total_estimated_loss_rate_m3_h', 0):.1f} ลบ.ม./ชม. "
                f"({data.get('total_estimated_loss_m3_day', 0):.1f} ลบ.ม./วัน)\n"
            )
            docs.append(Document(
                page_content=overview_text,
                metadata={"source": "mnf_anomaly_summary.json", "category": "MNF_SUMMARY", "title": "ภาพรวมตรวจจับน้ำรั่วไหล MNF"}
            ))

            # 2. Detailed Alerts
            for alert in data.get("alerts", []):
                alert_text = (
                    f"=== การแจ้งเตือนเหตุผิดปกติในเส้นท่อ (Pipe Incident Alert) ===\n"
                    f"รหัสแจ้งเตือน: {alert.get('alert_id', 'N/A')}\n"
                    f"โซน DMA: {alert.get('dma_code', 'N/A')} ({alert.get('dma_name', 'N/A')})\n"
                    f"สถานะ: {alert.get('status', 'N/A')} (ระดับความรุนแรง: {alert.get('severity', 'N/A')})\n"
                    f"ประเภทเหตุการณ์: {alert.get('alert_type', 'N/A')}\n"
                    f"อัตราการไหลเบี่ยงเบนจากค่าปกติ: +{alert.get('deviation_percent', 0):.1f}%\n"
                    f"ปริมาณน้ำรั่วไหลโดยประมาณ: {alert.get('estimated_leakage_m3_h', 0):.1f} ลบ.ม./ชม.\n"
                    f"แรงดันตก (Pressure Drop): {alert.get('pressure_drop_bar', 0):.2f} bar\n"
                    f"ข้อเสนอแนะและมาตรการแก้ไข: {alert.get('recommended_action', 'N/A')}\n"
                    f"เวลาตรวจพบ: {alert.get('created_at', 'N/A')}\n"
                )
                docs.append(Document(
                    page_content=alert_text,
                    metadata={
                        "source": "mnf_anomaly_summary.json",
                        "category": "PIPE_ALERT",
                        "dma_code": alert.get("dma_code", ""),
                        "alert_id": alert.get("alert_id", ""),
                        "title": f"เตือนภัยท่อ {alert.get('dma_code')}"
                    }
                ))
        except Exception as e:
            print(f"[Loader Warning] Could not parse MNF summary: {e}")

        return docs

    def _load_demand_forecast_telemetry(self) -> List[Document]:
        """Loads Demand Forecasting 24h & 7d summary per DMA"""
        file_24h = self.data_dir / "demand_forecast_24h.json"
        if not file_24h.exists():
            return []

        docs: List[Document] = []
        try:
            with open(file_24h, "r", encoding="utf-8") as f:
                records = json.load(f)

            # Group by DMA code
            dma_groups: Dict[str, List[Dict[str, Any]]] = {}
            for r in records:
                code = r.get("dma_code", "UNKNOWN")
                dma_groups.setdefault(code, []).append(r)

            for code, items in dma_groups.items():
                if not items:
                    continue
                demands = [it.get("predicted_demand", 0) for it in items]
                peak_demand = max(demands)
                peak_item = next(it for it in items if it.get("predicted_demand") == peak_demand)
                min_demand = min(demands)
                avg_demand = sum(demands) / len(demands)

                dma_text = (
                    f"=== สรุปพยากรณ์ความต้องการใช้น้ำ 24 ชั่วโมงข้างหน้า (DMA: {code}) ===\n"
                    f"ความต้องการน้ำเฉลี่ย: {avg_demand:.1f} ลบ.ม./ชม.\n"
                    f"ช่วงเวลาใช้น้ำสูงสุด (Peak Hour): {peak_item.get('forecast_timestamp', 'N/A')} "
                    f"ปริมาณสูงสุด: {peak_demand:.1f} ลบ.ม./ชม. (ช่วงความเชื่อมั่น 80% CI: {peak_item.get('lower_bound_80', 0):.1f} - {peak_item.get('upper_bound_80', 0):.1f} ลบ.ม./ชม.)\n"
                    f"ปริมาณใช้น้ำต่ำสุด (Off-Peak): {min_demand:.1f} ลบ.ม./ชม.\n"
                    f"คำแนะนำการสูบจ่ายน้ำ: ในช่วง Peak ({peak_item.get('forecast_timestamp')}) ควรเดินเครื่องสูบน้ำเสริมหรือดึงน้ำจากถังพักน้ำใส "
                    f"และควรสูบน้ำเติมถังพักล่วงหน้าในช่วง Off-Peak (22:00 - 06:00 น.) เพื่อประหยัดค่าไฟฟ้าอัตรา TOU\n"
                )
                docs.append(Document(
                    page_content=dma_text,
                    metadata={
                        "source": "demand_forecast_24h.json",
                        "category": "DEMAND_FORECAST",
                        "dma_code": code,
                        "title": f"พยากรณ์น้ำ 24 ชม. {code}"
                    }
                ))
        except Exception as e:
            print(f"[Loader Warning] Could not parse demand forecast: {e}")

        return docs

    def _load_model_accuracy_telemetry(self) -> List[Document]:
        """Loads ML Model Accuracy (TOR criteria: accuracy >= 85%)"""
        file_path = self.data_dir / "model_accuracy_summary.json"
        if not file_path.exists():
            return []

        docs: List[Document] = []
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                data = json.load(f)

            summary_lines = [
                "=== สรุปความแม่นยำโมเดลพยากรณ์ความต้องการน้ำ (ML Accuracy Summary) ===",
                "เกณฑ์มาตรฐาน TOR กปภ.: Accuracy >= 85.0% (MAPE <= 15.0%)",
                ""
            ]
            for zone, metrics in data.items():
                acc = metrics.get("accuracy_percent", 0)
                mape = metrics.get("mape_percent", 0)
                r2 = metrics.get("r2_score", 0)
                status = "ผ่านเกณฑ์ TOR" if acc >= 85.0 else "ไม่ผ่านเกณฑ์"
                summary_lines.append(
                    f"- โซน {zone}: ความแม่นยำ {acc:.1f}% (MAPE: {mape:.1f}%, R2: {r2:.3f}) -> {status}"
                )

            docs.append(Document(
                page_content="\n".join(summary_lines),
                metadata={
                    "source": "model_accuracy_summary.json",
                    "category": "MODEL_ACCURACY",
                    "title": "ความแม่นยำโมเดล ML"
                }
            ))
        except Exception as e:
            print(f"[Loader Warning] Could not parse model accuracy summary: {e}")

        return docs
