"""
main.py for Demand Forecast Module
Can be run directly: python modules/demand_forecast/main.py
"""

import sys
import os

# Ensure project root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from modules.demand_forecast.services.forecast_service import DemandForecastService

def main():
    service = DemandForecastService()
    service.run_pipeline()

if __name__ == "__main__":
    main()
