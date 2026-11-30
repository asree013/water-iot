# RAGs Module - PWA Water IoT AI Copilot (Tier 4)

โมดูล **Retrieval-Augmented Generation (RAG)** โดยใช้ **LangChain** ร่วมกับโมเดล **OpenAI** และฐานข้อมูลเวกเตอร์แบบ In-Memory สำหรับศูนย์ปฏิบัติการควบคุมน้ำประปาอัจฉริยะ การประปาส่วนภูมิภาค (กปภ.)

---

## 🏗️ สถาปัตยกรรมระบบ (Tier 4 Architecture)

```
┌──────────────────────────────────────────┐
│             Data Ingestion               │
│  - SOP & Standards (doc/skill/*.md)      │
│  - Pump Telemetry (pump_health.json)     │
│  - MNF Anomaly (mnf_anomaly.json)        │
│  - Demand Forecast (demand_24h/7d.json)  │
└────────────────────┬─────────────────────┘
                     │ Chunking & Metadata
                     ▼
┌──────────────────────────────────────────┐
│           Vector Store Service           │
│  - OpenAIEmbeddings (text-embedding-3)   │
│  - InMemoryVectorStore (Cosine Sim)      │
│  - Resilient Lexical Fallback            │
└────────────────────┬─────────────────────┘
                     │ Top-K Similarity Search
                     ▼
┌──────────────────────────────────────────┐
│             LangChain LCEL               │
│  - PromptTemplate (PWA Standard Rules)   │
│  - ChatOpenAI (gpt-4o-mini)              │
│  - Grounded Markdown Thai Answer         │
└──────────────────────────────────────────┘
```

---

## ⚙️ การตั้งค่า (.env)

ไฟล์ `.env` ที่ `python-etl/.env` รองรับ:
```ini
API_KEY_OPEN_AI=sk-proj-...
# หรือ OPENAI_API_KEY=sk-proj-...
OPENAI_MODEL_NAME=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
RAG_TEMPERATURE=0.2
RAG_TOP_K=4
```

---

## 🚀 วิธีการเรียกใช้งาน (CLI & Python API)

### 1. เรียกผ่าน CLI (ถามคำถามเดี่ยว)
```bash
python modules/RAGs/main.py --query "ปั๊มน้ำตัวไหนมีความเสี่ยงสูงสุด"
```

### 2. เรียกผ่าน CLI แบบ Interactive Chatbot
```bash
python modules/RAGs/main.py --interactive
```

### 3. รันชุดทดสอบความถูกต้องทั้ง 4 ด้าน
```bash
python modules/RAGs/main.py
```

### 4. เรียกผ่าน Master Pipeline (`python-etl/main.py`)
```bash
python main.py --module rag --query "รายงานเหตุท่อแตกฉับพลัน"
```

### 5. เรียกใช้งานในโค้ด Python
```python
from modules.RAGs import WaterRAGService

service = WaterRAGService()
service.initialize()

result = service.query("เกณฑ์แรงดันมาตรฐาน กปภ. ต้องไม่ต่ำกว่าเท่าไร?")
print(result["answer"])
print(result["sources"])
```
