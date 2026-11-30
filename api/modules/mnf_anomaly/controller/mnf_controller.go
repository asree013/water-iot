package controller

import (
	"api/modules/entities"

	"github.com/gofiber/fiber/v2"
)

type MNFController struct {
	useCase entities.TMNFUseCase
}

func NewMNFController(r fiber.Router, useCase entities.TMNFUseCase) *MNFController {
	controller := &MNFController{
		useCase: useCase,
	}
	r.Get("/alerts", controller.GetActiveAlerts)
	r.Get("/zone/:dma_code", controller.GetZoneMNF)
	r.Get("/summary", controller.GetMNFSummary)
	return controller
}

// GetActiveAlerts godoc
// @Summary      Get Active MNF Leak & Burst Alerts
// @Description  ดึงรายการแจ้งเตือนเหตุผิดปกติน้ำรั่วใต้ดินและท่อแตกฉับพลันที่ตรวจพบจาก Minimum Night Flow (02:00-04:00 น.)
// @Tags         MNFAnomaly
// @Produce      json
// @Success      200  {object}  map[string]interface{}
// @Failure      500  {object}  map[string]interface{}
// @Router       /api/v1/mnf/alerts [get]
func (m *MNFController) GetActiveAlerts(c *fiber.Ctx) error {
	alerts, err := m.useCase.GetActiveAlerts()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status":  fiber.StatusInternalServerError,
			"message": "Failed to fetch active MNF alerts",
			"error":   err.Error(),
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"status":  fiber.StatusOK,
		"message": "Fetch Active MNF Alerts Successfully",
		"count":   len(alerts),
		"data":    alerts,
	})
}

// GetZoneMNF godoc
// @Summary      Get Zone MNF Details & Leakage Estimation
// @Description  ดึงข้อมูลการวิเคราะห์ Minimum Night Flow (MNF), Baseline, อัตราน้ำสูญเสียจากการรั่วไหล ($m^3/h$) และแรงดันกลางคืนเจาะจงโซน DMA
// @Tags         MNFAnomaly
// @Produce      json
// @Param        dma_code path      string  true  "รหัสโซน DMA เช่น DMA-SK-02, DMA-KN-01, DMA-BKK-01"
// @Success      200      {object}  map[string]interface{}
// @Failure      404      {object}  map[string]interface{}
// @Router       /api/v1/mnf/zone/{dma_code} [get]
func (m *MNFController) GetZoneMNF(c *fiber.Ctx) error {
	dmaCode := c.Params("dma_code")
	record, err := m.useCase.GetZoneMNF(dmaCode)
	if err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"status":   fiber.StatusNotFound,
			"message":  "MNF record not found for zone: " + dmaCode,
			"error":    err.Error(),
			"dma_code": dmaCode,
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"status":  fiber.StatusOK,
		"message": "Fetch Zone MNF Successfully",
		"data":    record,
	})
}

// GetMNFSummary godoc
// @Summary      Get MNF Fleet Anomaly & Loss Summary
// @Description  ดึงสถิติสรุปภาพรวมการตรวจจับน้ำรั่ว/ท่อแตก และอัตราการสูญเสียน้ำรวมทั้งระบบ สำหรับ Executive Dashboard
// @Tags         MNFAnomaly
// @Produce      json
// @Success      200  {object}  map[string]interface{}
// @Failure      500  {object}  map[string]interface{}
// @Router       /api/v1/mnf/summary [get]
func (m *MNFController) GetMNFSummary(c *fiber.Ctx) error {
	summary, err := m.useCase.GetMNFSummary()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status":  fiber.StatusInternalServerError,
			"message": "Failed to fetch MNF summary",
			"error":   err.Error(),
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"status":  fiber.StatusOK,
		"message": "Fetch MNF Summary Successfully",
		"summary": summary,
	})
}
