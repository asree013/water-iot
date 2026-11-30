package controller

import (
	"api/modules/entities"

	"github.com/gofiber/fiber/v2"
)

type RAGController struct {
	useCase entities.TRAGUseCase
}

func NewRAGController(r fiber.Router, useCase entities.TRAGUseCase) *RAGController {
	controller := &RAGController{
		useCase: useCase,
	}
	r.Post("/query", controller.QueryRAG)
	r.Get("/status", controller.GetRAGStatus)
	r.Post("/reload", controller.ReloadRAG)
	return controller
}

// QueryRAG godoc
// @Summary      Query Water IoT RAG AI Copilot
// @Description  ส่งคำถามภาษาไทย/อังกฤษ เพื่อรับคำตอบวิเคราะห์ SCADA, SOP กปภ. และสถานะเครื่องสูบน้ำ/ท่อประปาโดยตรง
// @Tags         RAG
// @Accept       json
// @Produce      json
// @Param        request body entities.RAGQueryRequest true "คำถามของผู้ใช้งาน"
// @Success      200 {object} entities.RAGQueryResponse
// @Failure      400 {object} map[string]interface{}
// @Failure      500 {object} map[string]interface{}
// @Router       /api/v1/rag/query [post]
func (c *RAGController) QueryRAG(ctx *fiber.Ctx) error {
	var req entities.RAGQueryRequest
	if err := ctx.BodyParser(&req); err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status":  fiber.StatusBadRequest,
			"message": "Invalid request body",
			"error":   err.Error(),
		})
	}

	if stringsTrim := req.Question; len(stringsTrim) < 2 {
		return ctx.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status":  fiber.StatusBadRequest,
			"message": "Question must be at least 2 characters",
		})
	}

	resp, err := c.useCase.QueryRAG(req)
	if err != nil {
		return ctx.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status":  fiber.StatusInternalServerError,
			"message": "Failed to process RAG query",
			"error":   err.Error(),
		})
	}

	return ctx.Status(fiber.StatusOK).JSON(resp)
}

// GetRAGStatus godoc
// @Summary      Get RAG Service & Vector Index Status
// @Description  ตรวจสอบสถานะการทำงานของโมเดล AI, จำนวนเอกสารที่ทำ Index และความพร้อมในการตอบคำถาม
// @Tags         RAG
// @Produce      json
// @Success      200 {object} entities.RAGStatusResponse
// @Router       /api/v1/rag/status [get]
func (c *RAGController) GetRAGStatus(ctx *fiber.Ctx) error {
	resp, err := c.useCase.GetRAGStatus()
	if err != nil {
		return ctx.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status":  fiber.StatusInternalServerError,
			"message": "Failed to get RAG status",
			"error":   err.Error(),
		})
	}
	return ctx.Status(fiber.StatusOK).JSON(resp)
}

// ReloadRAG godoc
// @Summary      Reload Knowledge Base & Vector Index
// @Description  สั่งให้ RAG โหลดไฟล์ SOP และ telemetry จากดิสก์เข้าสู่ Vector Store ใหม่อีกครั้ง
// @Tags         RAG
// @Produce      json
// @Success      200 {object} map[string]interface{}
// @Router       /api/v1/rag/reload [post]
func (c *RAGController) ReloadRAG(ctx *fiber.Ctx) error {
	resp, err := c.useCase.ReloadRAG()
	if err != nil {
		return ctx.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status":  fiber.StatusInternalServerError,
			"message": "Failed to reload RAG knowledge base",
			"error":   err.Error(),
		})
	}
	return ctx.Status(fiber.StatusOK).JSON(resp)
}
