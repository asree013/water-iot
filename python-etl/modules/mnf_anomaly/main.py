"""
main.py for Minimum Night Flow (MNF) Leak & Burst Anomaly Detection Module
Can be run directly: python modules/mnf_anomaly/main.py
"""

import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from modules.mnf_anomaly.services.mnf_service import MNFAnomalyService

def main():
    service = MNFAnomalyService()
    service.run_detection()

if __name__ == "__main__":
    main()
