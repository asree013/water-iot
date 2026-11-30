"""
mnf_service.py
Service for evaluating Minimum Night Flow (02:00-04:00), detecting leaks & bursts, and saving alerts
"""

import os
import json
from datetime import datetime, timezone
from modules.mnf_anomaly.models.detector import MNFAnomalyDetector

DEFAULT_ZONES_CONFIG = [
    {
        "dma_code": "DMA-SK-01",
        "dma_name": "โซนเทศบาลนครสงขลา",
        "customer_count": 12500,
        "target_pressure": 2.2,
        "baseline_mnf": 38.0,
        "measured_mnf": 39.2,
        "night_pressure": 2.18,
        "condition": "NORMAL"
    },
    {
        "dma_code": "DMA-SK-02",
        "dma_name": "โซนหาดใหญ่-คอหงส์",
        "customer_count": 28000,
        "target_pressure": 2.5,
        "baseline_mnf": 58.0,
        "measured_mnf": 81.5,
        "night_pressure": 2.25,
        "condition": "GRADUAL_LEAK"
    },
    {
        "dma_code": "DMA-PB-01",
        "dma_name": "โซนเทศบาลเมืองเพชรบุรี",
        "customer_count": 14200,
        "target_pressure": 2.0,
        "baseline_mnf": 28.0,
        "measured_mnf": 29.1,
        "night_pressure": 1.98,
        "condition": "NORMAL"
    },
    {
        "dma_code": "DMA-KN-01",
        "dma_name": "โซนสะพานข้ามแม่น้ำแคว กาญจนบุรี",
        "customer_count": 11800,
        "target_pressure": 2.2,
        "baseline_mnf": 32.0,
        "measured_mnf": 62.4,
        "night_pressure": 1.45,
        "condition": "SUDDEN_BURST"
    },
    {
        "dma_code": "DMA-BKK-01",
        "dma_name": "โซนดินแดง กทม",
        "customer_count": 35000,
        "target_pressure": 2.4,
        "baseline_mnf": 65.0,
        "measured_mnf": 77.8,
        "night_pressure": 2.32,
        "condition": "SUSPECTED_LEAK"
    },
    {
        "dma_code": "DMA-01",
        "dma_name": "โซนสงขลาเขต 1 (ระบบเดิม)",
        "customer_count": 15000,
        "target_pressure": 2.0,
        "baseline_mnf": 42.0,
        "measured_mnf": 43.5,
        "night_pressure": 2.02,
        "condition": "NORMAL"
    },
    {
        "dma_code": "DMA-03",
        "dma_name": "โซนนิคมอุตสาหกรรมภาคใต้",
        "customer_count": 1850,
        "target_pressure": 2.5,
        "baseline_mnf": 52.0,
        "measured_mnf": 54.0,
        "night_pressure": 2.48,
        "condition": "NORMAL"
    }
]

class MNFAnomalyService:
    def __init__(self, data_dir=None):
        base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
        self.data_dir = data_dir or os.path.join(base_dir, "data")
        os.makedirs(self.data_dir, exist_ok=True)

    def run_detection(self, zones_config=None):
        zones = zones_config or DEFAULT_ZONES_CONFIG
        print("=" * 65)
        print("  MINIMUM NIGHT FLOW (MNF) LEAK & BURST ANOMALY DETECTION")
        print("=" * 65)

        results = []
        active_alerts = []
        total_leak_loss_m3_h = 0.0

        for z in zones:
            res = MNFAnomalyDetector.analyze_zone(z)
            results.append(res)
            if res["is_active_alert"]:
                active_alerts.append({
                    "alert_id": res["alert_id"],
                    "dma_code": res["dma_code"],
                    "dma_name": res["dma_name"],
                    "status": res["status"],
                    "severity": res["severity"],
                    "alert_type": res["alert_type"],
                    "deviation_percent": res["deviation_percent"],
                    "estimated_leakage_m3_h": res["estimated_leakage_m3_h"],
                    "pressure_drop_bar": res["pressure_drop_bar"],
                    "recommended_action": res["recommended_action"],
                    "created_at": res["analyzed_at"]
                })
                total_leak_loss_m3_h += res["estimated_leakage_m3_h"]

            print(f"[{res['dma_code']}] MNF: {res['measured_mnf_m3_h']:5.1f} m3/h (Base: {res['baseline_mnf_m3_h']:4.1f}) | Dev: {res['deviation_percent']:+5.1f}% | Status: {res['status']:<15} | Score: {res['anomaly_score']}")

        summary = {
            "total_zones_monitored": len(results),
            "active_alerts_count": len(active_alerts),
            "burst_count": sum(1 for r in results if r["status"] == "BURST_ALARM"),
            "leak_count": sum(1 for r in results if r["status"] == "CONFIRMED_LEAK"),
            "suspected_count": sum(1 for r in results if r["status"] == "SUSPECTED_LEAK"),
            "normal_count": sum(1 for r in results if r["status"] == "NORMAL"),
            "total_estimated_loss_rate_m3_h": round(total_leak_loss_m3_h, 1),
            "total_estimated_loss_m3_day": round(total_leak_loss_m3_h * 24.0, 1),
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "alerts": active_alerts,
            "zones": {r["dma_code"]: r for r in results}
        }

        output_path = os.path.join(self.data_dir, "mnf_anomaly_summary.json")
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(summary, f, ensure_ascii=False, indent=2)

        print("-" * 65)
        print(f"Assessment complete. {len(active_alerts)} active alerts detected.")
        print(f"Total estimated leakage: {summary['total_estimated_loss_rate_m3_h']} m3/h ({summary['total_estimated_loss_m3_day']} m3/day)")
        print(f"Summary written to: {output_path}")
        print("=" * 65)

        return summary
