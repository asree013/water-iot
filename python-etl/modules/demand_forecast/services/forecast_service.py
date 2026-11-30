"""
forecast_service.py
Service orchestrating training, evaluation, and recursive multi-step forecasting for all DMA zones
"""

import os
import json
import pandas as pd
from modules.demand_forecast.models.forecaster import WaterDemandForecaster
from modules.demand_forecast.services.data_generator import generate_historical_demand_data

ZONES = ["DMA-01", "DMA-02", "DMA-03", "DMA-SK-01", "DMA-PB-01", "DMA-KN-01", "DMA-BKK-01"]

class DemandForecastService:
    def __init__(self, data_dir=None, model_dir=None):
        base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
        self.data_dir = data_dir or os.path.join(base_dir, "data")
        self.model_dir = model_dir or os.path.join(base_dir, "models")
        os.makedirs(self.data_dir, exist_ok=True)
        os.makedirs(self.model_dir, exist_ok=True)

    def run_pipeline(self, days=180):
        csv_path = os.path.join(self.data_dir, "water_demand_historical.csv")
        if not os.path.exists(csv_path):
            print("[Forecast Service] Generating historical time-series dataset...")
            df_raw = generate_historical_demand_data(days=days, output_path=csv_path)
        else:
            print(f"[Forecast Service] Loading historical dataset from: {csv_path}")
            df_raw = pd.read_csv(csv_path)

        all_24h_forecasts = []
        all_7d_forecasts = []
        model_summaries = {}

        print("=" * 65)
        print("      WATER DEMAND FORECASTING (24h / 7d) - TOR COMPLIANT")
        print("=" * 65)

        for dma_code in ZONES:
            print(f"\n>>> Processing Zone: {dma_code}")
            forecaster = WaterDemandForecaster(dma_code=dma_code)

            metrics = forecaster.train(df_raw)
            model_summaries[dma_code] = metrics
            forecaster.save_model(self.model_dir)

            forecast_168h = forecaster.forecast_multistep(df_raw, horizon_hours=168)
            forecast_24h = forecast_168h[:24]

            all_24h_forecasts.extend(forecast_24h)
            all_7d_forecasts.extend(forecast_168h)

        out_24h_path = os.path.join(self.data_dir, "demand_forecast_24h.json")
        out_7d_path = os.path.join(self.data_dir, "demand_forecast_7d.json")
        out_summary_path = os.path.join(self.data_dir, "model_accuracy_summary.json")

        with open(out_24h_path, "w", encoding="utf-8") as f:
            json.dump(all_24h_forecasts, f, ensure_ascii=False, indent=2)

        with open(out_7d_path, "w", encoding="utf-8") as f:
            json.dump(all_7d_forecasts, f, ensure_ascii=False, indent=2)

        with open(out_summary_path, "w", encoding="utf-8") as f:
            json.dump(model_summaries, f, ensure_ascii=False, indent=2)

        print("\n" + "=" * 65)
        print("                    EVALUATION SUMMARY")
        print("=" * 65)
        for zone, met in model_summaries.items():
            status = "PASSED" if met["tor_standard_met"] else "FAILED"
            print(f"[{zone}] Accuracy: {met['accuracy_percent']}% | R2: {met['r2_score']} | Status: {status}")

        print("\n[Forecast Service] Forecast artifacts created successfully:")
        print(f"  - 24h Forecast: {out_24h_path} ({len(all_24h_forecasts)} hourly records)")
        print(f"  - 7d Forecast:  {out_7d_path} ({len(all_7d_forecasts)} hourly records)")
        print(f"  - Accuracy:    {out_summary_path}")

        return {
            "forecast_24h": all_24h_forecasts,
            "forecast_7d": all_7d_forecasts,
            "model_summaries": model_summaries
        }
