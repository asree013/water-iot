"""
main.py for Pump Health & PTTF Module
Can be run directly: python modules/pump_health/main.py
"""

import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from modules.pump_health.services.pump_service import PumpHealthService

def main():
    service = PumpHealthService()
    service.run_assessment()

if __name__ == "__main__":
    main()
