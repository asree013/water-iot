"""
data_generator.py
Service for generating synthetic historical water demand dataset based on Herrera et al. (2010)
"""

import os
import math
import numpy as np
import pandas as pd
from datetime import datetime, timedelta

def get_hourly_pattern(hour, is_weekend):
    if is_weekend:
        weights = [
            0.35, 0.30, 0.28, 0.28, 0.32, 0.45,
            0.65, 0.90, 1.25, 1.35, 1.25, 1.15,
            1.10, 1.05, 1.00, 1.00, 1.10, 1.25,
            1.35, 1.30, 1.15, 0.95, 0.70, 0.50
        ]
    else:
        weights = [
            0.32, 0.28, 0.25, 0.26, 0.35, 0.60,
            1.15, 1.38, 1.20, 0.95, 0.90, 1.00,
            0.95, 0.90, 0.90, 0.95, 1.10, 1.30,
            1.40, 1.28, 1.05, 0.85, 0.60, 0.42
        ]
    return weights[hour]

def generate_historical_demand_data(days=180, output_path=None):
    np.random.seed(42)
    end_time = datetime(2026, 11, 25, 12, 0, 0)
    start_time = end_time - timedelta(days=days)

    zones_meta = {
        "DMA-01": {
            "name": "โซนเทศบาลนครหาดใหญ่ 1",
            "province": "สงขลา",
            "base_demand": 210.0,
            "base_pressure": 2.4,
            "temp_mean": 29.5
        },
        "DMA-02": {
            "name": "โซนคลองแห",
            "province": "สงขลา",
            "base_demand": 160.0,
            "base_pressure": 2.2,
            "temp_mean": 29.5
        },
        "DMA-03": {
            "name": "โซนนิคมอุตสาหกรรมภาคใต้",
            "province": "สงขลา",
            "base_demand": 280.0,
            "base_pressure": 2.6,
            "temp_mean": 29.8
        },
        "DMA-SK-01": {
            "name": "โซนเทศบาลนครสงขลา",
            "province": "สงขลา",
            "base_demand": 145.0,
            "base_pressure": 2.2,
            "temp_mean": 29.5
        },
        "DMA-PB-01": {
            "name": "โซนเทศบาลเมืองเพชรบุรี",
            "province": "เพชรบุรี",
            "base_demand": 115.0,
            "base_pressure": 2.5,
            "temp_mean": 30.2
        },
        "DMA-KN-01": {
            "name": "โซนเทศบาลเมืองกาญจนบุรี",
            "province": "กาญจนบุรี",
            "base_demand": 175.0,
            "base_pressure": 2.8,
            "temp_mean": 31.0
        },
        "DMA-BKK-01": {
            "name": "โซนดินแดง-ห้วยขวาง",
            "province": "กรุงเทพมหานคร",
            "base_demand": 350.0,
            "base_pressure": 2.0,
            "temp_mean": 32.0
        }
    }

    total_hours = days * 24
    time_index = [start_time + timedelta(hours=i) for i in range(total_hours)]

    records = []
    for dma_code, meta in zones_meta.items():
        base = meta["base_demand"]
        base_p = meta["base_pressure"]
        base_t = meta["temp_mean"]

        seasonal_trend = np.linspace(-0.05, 0.05, total_hours)
        macro_cycle = 0.08 * np.sin(2 * np.pi * np.arange(total_hours) / (24 * 30))

        for idx, ts in enumerate(time_index):
            hour = ts.hour
            dow = ts.weekday()
            is_weekend = dow >= 5

            hourly_factor = get_hourly_pattern(hour, is_weekend)
            day_factor = 1.08 if is_weekend else 0.98

            temp_fluctuation = 4.0 * np.sin(2 * np.pi * (hour - 9) / 24)
            temp = base_t + temp_fluctuation + np.random.normal(0, 0.8)
            temp_effect = 1.0 + (temp - base_t) * 0.008

            p_drop = (hourly_factor - 1.0) * 0.35
            pressure = max(1.2, base_p - p_drop + np.random.normal(0, 0.05))

            noise = np.random.normal(1.0, 0.035)

            demand = base * hourly_factor * day_factor * temp_effect * (1.0 + seasonal_trend[idx] + macro_cycle[idx]) * noise
            demand = max(5.0, round(demand, 2))

            records.append({
                "timestamp": ts.strftime("%Y-%m-%d %H:%M:%S"),
                "dma_code": dma_code,
                "dma_name": meta["name"],
                "province": meta["province"],
                "actual_demand": demand,
                "temperature": round(temp, 1),
                "pressure": round(pressure, 2),
                "hour": hour,
                "day_of_week": dow,
                "is_weekend": int(is_weekend)
            })

    df = pd.DataFrame(records)
    if output_path:
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        df.to_csv(output_path, index=False)
        print(f"[Data Generator] Successfully generated {len(df)} records -> {output_path}")

    return df
