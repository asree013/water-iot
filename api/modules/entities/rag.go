package entities

// RAGQueryRequest โครงสร้างคำถามสำหรับ RAG AI Copilot
type RAGQueryRequest struct {
	Question string `json:"question" validate:"required,min=2"`
	TopK     int    `json:"top_k,omitempty"`
}

// RAGSourceDoc ข้อมูลเอกสารอ้างอิง
type RAGSourceDoc struct {
	Title    string `json:"title"`
	Category string `json:"category"`
	Source   string `json:"source"`
	Snippet  string `json:"snippet"`
}

// RAGQueryResponse โครงสร้างคำตอบจาก RAG
type RAGQueryResponse struct {
	Status        int            `json:"status"`
	Message       string         `json:"message"`
	Question      string         `json:"question"`
	Answer        string         `json:"answer"`
	Sources       []RAGSourceDoc `json:"sources"`
	Model         string         `json:"model"`
	DocsRetrieved int            `json:"docs_retrieved"`
}

// RAGStatusResponse ข้อมูลสถานะของระบบ RAG
type RAGStatusResponse struct {
	Status int                    `json:"status"`
	Data   map[string]interface{} `json:"data"`
}

// TRAGUseCase Interface สำหรับ RAG Copilot UseCase
type TRAGUseCase interface {
	QueryRAG(req RAGQueryRequest) (*RAGQueryResponse, error)
	GetRAGStatus() (*RAGStatusResponse, error)
	ReloadRAG() (map[string]interface{}, error)
}
