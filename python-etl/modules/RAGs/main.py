"""
main.py for RAG Module (Tier 4 LLM Copilot)
Usage:
  python modules/RAGs/main.py                           # Runs standard test queries
  python modules/RAGs/main.py --query "คำถามที่ต้องการถาม"
  python modules/RAGs/main.py --interactive            # Interactive terminal chat
"""

import sys
import os
import argparse

# Ensure project root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from modules.RAGs.services.rag_service import WaterRAGService
from modules.RAGs.config import RAGConfig


def run_interactive(service: WaterRAGService):
    print("\n" + "=" * 65)
    print("      WATER IOT PWA - AI COPILOT INTERACTIVE CHAT (TIER 4)")
    print("      (พิมพ์ 'exit' หรือ 'quit' เพื่อออกจากโปรแกรม)")
    print("=" * 65)

    while True:
        try:
            user_input = input("\n💬 คุณ (วิศวกร/ผู้ควบคุม): ").strip()
            if not user_input:
                continue
            if user_input.lower() in ["exit", "quit", "q"]:
                print("ออกจากระบบ AI Copilot สวัสดีครับ")
                break

            print("\n🤖 กำลังค้นหาข้อมูลและประมวลผลคำตอบ...")
            res = service.query(user_input)

            print("\n" + "-" * 60)
            print(res["answer"])
            print("-" * 60)
            print(f"📚 เอกสารที่ใช้อ้างอิง ({len(res['sources'])} รายการ):")
            for i, src in enumerate(res["sources"], 1):
                print(f"  {i}. [{src['category']}] {src['title']} ({src['source']})")

        except KeyboardInterrupt:
            print("\nสิ้นสุดการทำงาน")
            break


def run_test_suite(service: WaterRAGService):
    test_queries = [
        "ปั๊มน้ำตัวไหนมีความเสี่ยงชำรุดสูงสุดในปัจจุบัน และ PTTF เหลือเท่าไร?",
        "มีรายงานเหตุน้ำรั่วไหลหรือท่อแตก (Burst Alarm) ในพื้นที่ใดบ้าง และแนะนำมาตรการแก้ไขอย่างไร?",
        "พยากรณ์ความต้องการใช้น้ำของโซน DMA-01 ใน 24 ชม. ข้างหน้ามีแนวโน้มอย่างไร และควรวางแผนเดินปั๊มอย่างไร?",
        "เกณฑ์แรงดันน้ำบริการมาตรฐานของ กปภ. ต้องไม่ต่ำกว่าเท่าไร?"
    ]

    print("\n" + "=" * 65)
    print("      RUNNING RAG VERIFICATION TEST SUITE (4 DOMAIN QUERIES)")
    print("=" * 65)

    for idx, q in enumerate(test_queries, 1):
        print(f"\n[Test Query {idx}/4]: {q}")
        res = service.query(q)
        print("-" * 60)
        print(res["answer"])
        print("-" * 60)
        print(f"แหล่งอ้างอิง ({len(res['sources'])} แหล่ง):")
        for src in res["sources"][:2]:
            print(f"  - {src['title']} ({src['category']})")
        print("=" * 65)


def main():
    parser = argparse.ArgumentParser(description="Water IoT RAG Copilot CLI (Tier 4)")
    parser.add_argument("--query", "-q", type=str, help="Single query to ask the RAG copilot")
    parser.add_argument("--interactive", "-i", action="store_true", help="Start interactive CLI chat session")
    args = parser.parse_args()

    service = WaterRAGService()
    service.initialize()

    if args.interactive:
        run_interactive(service)
    elif args.query:
        print(f"\n[คำถาม]: {args.query}")
        res = service.query(args.query)
        print("\n[คำตอบ]:")
        print(res["answer"])
        print("\n[แหล่งอ้างอิง]:")
        for src in res["sources"]:
            print(f"- {src['title']} ({src['source']})")
    else:
        run_test_suite(service)


if __name__ == "__main__":
    main()
