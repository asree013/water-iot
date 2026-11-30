"""
main.py - Master ML & RAG Pipeline Orchestrator (ML Tier 3 + Tier 4 - TOR กปภ.)
Orchestrates all Machine Learning and RAG modules:
1. Demand Forecasting (24h / 7d)
2. Pump Health Score & PTTF
3. Minimum Night Flow (MNF) Leak & Burst Anomaly Detection
4. RAG AI Copilot (LangChain + OpenAI + Domain SOPs)

Usage:
  python main.py                    # Runs ML pipelines (1-3)
  python main.py --module all       # Runs all ML pipelines
  python main.py --module demand    # Runs only demand forecasting
  python main.py --module pump      # Runs only pump health assessment
  python main.py --module mnf       # Runs only MNF leak/burst anomaly detection
  python main.py --module rag       # Runs RAG knowledge indexing & verification
"""

import sys
import argparse
from modules.demand_forecast.services.forecast_service import DemandForecastService
from modules.pump_health.services.pump_service import PumpHealthService
from modules.mnf_anomaly.services.mnf_service import MNFAnomalyService
from modules.RAGs.services.rag_service import WaterRAGService

def run_demand_forecast():
    service = DemandForecastService()
    return service.run_pipeline()

def run_pump_health():
    service = PumpHealthService()
    return service.run_assessment()

def run_mnf_anomaly():
    service = MNFAnomalyService()
    return service.run_detection()

def run_rag_pipeline(query: str = None):
    service = WaterRAGService()
    service.initialize()
    if query:
        res = service.query(query)
        print("\n" + "=" * 60)
        print(f"คำถาม: {query}")
        print("คำตอบ:")
        print(res["answer"])
        print("=" * 60)
    else:
        # Run standard test query
        res = service.query("ปั๊มน้ำตัวไหนมีความเสี่ยงชำรุดสูงสุดในปัจจุบัน และ PTTF เหลือเท่าไร?")
        print("\n[RAG Verification Test Result]:")
        print(res["answer"][:400] + "...")
    return service

def main():
    parser = argparse.ArgumentParser(description="Water IoT Machine Learning & RAG Pipeline Orchestrator")
    parser.add_argument(
        "--module",
        choices=["all", "demand", "pump", "mnf", "rag"],
        default="all",
        help="Specify which module to run (default: all)"
    )
    parser.add_argument(
        "--query",
        type=str,
        default=None,
        help="Query string for RAG module (when --module rag is selected)"
    )
    args = parser.parse_args()

    print("=" * 70)
    print("      WATER IOT MACHINE LEARNING & RAG MASTER PIPELINE")
    print("=" * 70)

    if args.module in ["all", "demand"]:
        print("\n[Stage 1/4] Running Water Demand Forecasting (24h / 7d)...")
        run_demand_forecast()

    if args.module in ["all", "pump"]:
        print("\n[Stage 2/4] Running Pump Health Score & PTTF Assessment...")
        run_pump_health()

    if args.module in ["all", "mnf"]:
        print("\n[Stage 3/4] Running MNF Leak & Burst Anomaly Detection...")
        run_mnf_anomaly()

    if args.module in ["rag"]:
        print("\n[Stage 4/4] Running RAG Knowledge Indexing & Copilot Query...")
        run_rag_pipeline(args.query)

    print("\n" + "=" * 70)
    print("  REQUESTED MODULES EXECUTED AND ARTIFACTS PERSISTED")
    print("=" * 70)

if __name__ == "__main__":
    main()
