"""
pump_service.py
Service for assessing pump fleet health, computing PTTF and saving artifacts
"""

import os
import json
from datetime import datetime, timezone
from modules.pump_health.models.pump_evaluator import PumpHealthEvaluator

DEFAULT_PUMP_ASSETS = [
    {
        "pump_id": "PUMP-SK-01",
        "pump_name": "เครื่องสูบน้ำแรงดันสูง หมายเลข 1 (สงขลา)",
        "station_name": "สถานีผลิตน้ำสงขลา (หัวเขาแดง)",
        "dma_code": "DMA-SK-01",
        "rated_flow_m3_h": 500.0,
        "rated_head_bar": 5.0,
        "rated_power_kw": 90.0,
        "install_year": 2021,
        "status": "ACTIVE",
        "telemetry": {
            "vibration_rms_mm_s": 2.15,
            "bearing_temp_c": 57.8,
            "motor_temp_c": 63.4,
            "flow_rate_m3_h": 485.0,
            "head_bar": 4.9,
            "power_kw": 88.5,
            "operating_hours": 3420,
            "cavitation_index": 0.42
        }
    },
    {
        "pump_id": "PUMP-SK-02",
        "pump_name": "เครื่องสูบน้ำเพิ่มแรงดัน Booster หมายเลข 2 (หาดใหญ่)",
        "station_name": "สถานีสูบน้ำเพิ่มแรงดันคอหงส์",
        "dma_code": "DMA-SK-02",
        "rated_flow_m3_h": 400.0,
        "rated_head_bar": 4.5,
        "rated_power_kw": 75.0,
        "install_year": 2019,
        "status": "ACTIVE",
        "telemetry": {
            "vibration_rms_mm_s": 3.65,
            "bearing_temp_c": 69.2,
            "motor_temp_c": 74.5,
            "flow_rate_m3_h": 365.0,
            "head_bar": 4.1,
            "power_kw": 76.2,
            "operating_hours": 6850,
            "cavitation_index": 0.85
        }
    },
    {
        "pump_id": "PUMP-PB-01",
        "pump_name": "เครื่องสูบน้ำดิบ หมายเลข 1 (เพชรบุรี)",
        "station_name": "สถานีสูบน้ำดิบบ้านลาด",
        "dma_code": "DMA-PB-01",
        "rated_flow_m3_h": 600.0,
        "rated_head_bar": 4.0,
        "rated_power_kw": 110.0,
        "install_year": 2022,
        "status": "ACTIVE",
        "telemetry": {
            "vibration_rms_mm_s": 1.75,
            "bearing_temp_c": 52.4,
            "motor_temp_c": 59.1,
            "flow_rate_m3_h": 595.0,
            "head_bar": 4.0,
            "power_kw": 105.0,
            "operating_hours": 2150,
            "cavitation_index": 0.31
        }
    },
    {
        "pump_id": "PUMP-KN-01",
        "pump_name": "เครื่องสูบน้ำแม่น้ำแคว หมายเลข 1 (กาญจนบุรี)",
        "station_name": "สถานีสูบน้ำแม่น้ำแควใหญ่",
        "dma_code": "DMA-KN-01",
        "rated_flow_m3_h": 550.0,
        "rated_head_bar": 4.8,
        "rated_power_kw": 100.0,
        "install_year": 2018,
        "status": "WARNING",
        "telemetry": {
            "vibration_rms_mm_s": 5.45,
            "bearing_temp_c": 75.6,
            "motor_temp_c": 81.2,
            "flow_rate_m3_h": 460.0,
            "head_bar": 3.9,
            "power_kw": 98.4,
            "operating_hours": 9400,
            "cavitation_index": 1.78
        }
    },
    {
        "pump_id": "PUMP-BKK-01",
        "pump_name": "เครื่องสูบน้ำจ่ายน้ำแรงดันสูง หมายเลข 1 (ดินแดง กทม)",
        "station_name": "สถานีจ่ายน้ำดินแดง",
        "dma_code": "DMA-BKK-01",
        "rated_flow_m3_h": 800.0,
        "rated_head_bar": 5.5,
        "rated_power_kw": 160.0,
        "install_year": 2023,
        "status": "ACTIVE",
        "telemetry": {
            "vibration_rms_mm_s": 1.45,
            "bearing_temp_c": 49.8,
            "motor_temp_c": 56.7,
            "flow_rate_m3_h": 790.0,
            "head_bar": 5.4,
            "power_kw": 155.0,
            "operating_hours": 1450,
            "cavitation_index": 0.25
        }
    },
    {
        "pump_id": "PUMP-BKK-02",
        "pump_name": "เครื่องสูบน้ำจ่ายน้ำแรงดันสูง หมายเลข 2 (สุทธิสาร กทม)",
        "station_name": "สถานีจ่ายน้ำสุทธิสาร",
        "dma_code": "DMA-BKK-01",
        "rated_flow_m3_h": 750.0,
        "rated_head_bar": 5.2,
        "rated_power_kw": 150.0,
        "install_year": 2017,
        "status": "CRITICAL",
        "telemetry": {
            "vibration_rms_mm_s": 7.65,
            "bearing_temp_c": 84.5,
            "motor_temp_c": 89.2,
            "flow_rate_m3_h": 580.0,
            "head_bar": 4.1,
            "power_kw": 158.0,
            "operating_hours": 12800,
            "cavitation_index": 2.15
        }
    },
    {
        "pump_id": "PUMP-IND-01",
        "pump_name": "เครื่องสูบน้ำนิคมอุตสาหกรรม หมายเลข 1 (DMA-03)",
        "station_name": "สถานีสูบจ่ายน้ำนิคมอุตสาหกรรมภาคใต้",
        "dma_code": "DMA-03",
        "rated_flow_m3_h": 650.0,
        "rated_head_bar": 5.0,
        "rated_power_kw": 125.0,
        "install_year": 2020,
        "status": "ACTIVE",
        "telemetry": {
            "vibration_rms_mm_s": 2.40,
            "bearing_temp_c": 60.1,
            "motor_temp_c": 66.5,
            "flow_rate_m3_h": 630.0,
            "head_bar": 4.9,
            "power_kw": 120.0,
            "operating_hours": 4600,
            "cavitation_index": 0.55
        }
    }
]

class PumpHealthService:
    def __init__(self, data_dir=None):
        base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
        self.data_dir = data_dir or os.path.join(base_dir, "data")
        os.makedirs(self.data_dir, exist_ok=True)

    def run_assessment(self, pump_assets=None):
        pumps = pump_assets or DEFAULT_PUMP_ASSETS
        print("=" * 65)
        print("  PUMP HEALTH SCORE & PTTF ASSESSMENT (PREDICTIVE MAINTENANCE)")
        print("=" * 65)

        evaluated_pumps = []
        total_health = 0.0
        status_counts = {"EXCELLENT": 0, "GOOD": 0, "WARNING": 0, "CRITICAL": 0}

        for p in pumps:
            res = PumpHealthEvaluator.evaluate(p)
            evaluated_pumps.append(res)
            total_health += res["health_score"]
            status_counts[res["health_status"]] += 1
            print(f"[{res['pump_id']}] Health: {res['health_score']:5.1f}% ({res['health_status']:<9}) | PTTF: {res['pttf_days']:3d} days ({res['pttf_hours']:4d} hrs) | ISO: {res['iso_10816_zone']}")

        summary = {
            "total_pumps": len(evaluated_pumps),
            "avg_health_score": round(total_health / len(evaluated_pumps), 1),
            "status_distribution": status_counts,
            "urgent_action_required": status_counts["CRITICAL"] > 0,
            "critical_pumps_count": status_counts["CRITICAL"],
            "warning_pumps_count": status_counts["WARNING"],
            "healthy_pumps_count": status_counts["EXCELLENT"] + status_counts["GOOD"],
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "pumps": {p["pump_id"]: p for p in evaluated_pumps}
        }

        output_path = os.path.join(self.data_dir, "pump_health_summary.json")
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(summary, f, ensure_ascii=False, indent=2)

        print("-" * 65)
        print(f"Successfully evaluated {len(evaluated_pumps)} pumps.")
        print(f"Summary saved to: {output_path}")
        print("=" * 65)

        return summary
