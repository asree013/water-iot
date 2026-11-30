package controller_test

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"api/modules/entities"
	"api/modules/mnf_anomaly/controller"
	"api/modules/mnf_anomaly/usecase"

	"github.com/gofiber/fiber/v2"
)

type MockMNFRepo struct {
	records map[string]entities.TMNFRecord
	alerts  []entities.TMNFAlert
}

func (m *MockMNFRepo) GetAllRecords() ([]entities.TMNFRecord, error) {
	var list []entities.TMNFRecord
	for _, r := range m.records {
		list = append(list, r)
	}
	return list, nil
}

func (m *MockMNFRepo) GetRecordByDMA(dmaCode string) (entities.TMNFRecord, error) {
	r, ok := m.records[dmaCode]
	if !ok {
		return r, errors.New("record not found")
	}
	return r, nil
}

func (m *MockMNFRepo) GetActiveAlerts() ([]entities.TMNFAlert, error) {
	return m.alerts, nil
}

func (m *MockMNFRepo) SaveRecordsBatch(records []entities.TMNFRecord) error {
	for _, r := range records {
		m.records[r.DMACode] = r
	}
	return nil
}

func (m *MockMNFRepo) SaveAlertsBatch(alerts []entities.TMNFAlert) error {
	m.alerts = append(m.alerts, alerts...)
	return nil
}

func setupMNFApp() *fiber.App {
	app := fiber.New()

	recordsMap := map[string]entities.TMNFRecord{
		"DMA-KN-01": {
			ID:                         1,
			DMACode:                    "DMA-KN-01",
			DMAName:                    "โซนสะพานข้ามแม่น้ำแคว กาญจนบุรี",
			RecordDate:                 "2026-11-25",
			MeasuredMNFM3H:             62.4,
			BaselineMNFM3H:             32.0,
			LegitimateNightConsumption: 14.16,
			EstimatedLeakageM3H:        30.4,
			EstimatedLeakageM3Day:      729.6,
			NightPressureBar:           1.45,
			TargetPressureBar:          2.2,
			PressureDropBar:            0.75,
			DeviationPercent:           95.0,
			AnomalyScore:               0.96,
			Status:                     "BURST_ALARM",
			Severity:                   "CRITICAL",
			AlertType:                  "SUDDEN_BURST",
			AlertID:                    "MNF-ALT-DMAKN01-20261125",
			RecommendedAction:          "วิกฤตท่อประธานแตก",
			IsActiveAlert:              true,
			CreatedAt:                  time.Now(),
		},
		"DMA-SK-02": {
			ID:                         2,
			DMACode:                    "DMA-SK-02",
			DMAName:                    "โซนหาดใหญ่-คอหงส์",
			RecordDate:                 "2026-11-25",
			MeasuredMNFM3H:             81.5,
			BaselineMNFM3H:             58.0,
			LegitimateNightConsumption: 33.6,
			EstimatedLeakageM3H:        23.5,
			EstimatedLeakageM3Day:      564.0,
			NightPressureBar:           2.25,
			TargetPressureBar:          2.5,
			PressureDropBar:            0.25,
			DeviationPercent:           40.5,
			AnomalyScore:               0.85,
			Status:                     "CONFIRMED_LEAK",
			Severity:                   "HIGH",
			AlertType:                  "BACKGROUND_LEAK",
			AlertID:                    "MNF-ALT-DMASK02-20261125",
			RecommendedAction:          "ยืนยันน้ำรั่วใต้ดิน",
			IsActiveAlert:              true,
			CreatedAt:                  time.Now(),
		},
	}

	alertsList := []entities.TMNFAlert{
		{
			ID:                  1,
			AlertID:             "MNF-ALT-DMAKN01-20261125",
			DMACode:             "DMA-KN-01",
			DMAName:             "โซนสะพานข้ามแม่น้ำแคว กาญจนบุรี",
			Status:              "BURST_ALARM",
			Severity:            "CRITICAL",
			AlertType:           "SUDDEN_BURST",
			DeviationPercent:    95.0,
			EstimatedLeakageM3H: 30.4,
			PressureDropBar:     0.75,
			RecommendedAction:   "วิกฤตท่อประธานแตก",
			CreatedAt:           time.Now(),
		},
		{
			ID:                  2,
			AlertID:             "MNF-ALT-DMASK02-20261125",
			DMACode:             "DMA-SK-02",
			DMAName:             "โซนหาดใหญ่-คอหงส์",
			Status:              "CONFIRMED_LEAK",
			Severity:            "HIGH",
			AlertType:           "BACKGROUND_LEAK",
			DeviationPercent:    40.5,
			EstimatedLeakageM3H: 23.5,
			PressureDropBar:     0.25,
			RecommendedAction:   "ยืนยันน้ำรั่วใต้ดิน",
			CreatedAt:           time.Now(),
		},
	}

	repo := &MockMNFRepo{records: recordsMap, alerts: alertsList}
	uc := usecase.NewMNFUseCase(repo)
	group := app.Group("/api/v1/mnf")
	controller.NewMNFController(group, uc)
	return app
}

func TestGetMNFAlertsAndZones_Success(t *testing.T) {
	app := setupMNFApp()

	// 1. ทดสอบ GET /api/v1/mnf/alerts
	reqAlerts := httptest.NewRequest(http.MethodGet, "/api/v1/mnf/alerts", nil)
	respAlerts, err := app.Test(reqAlerts)
	if err != nil {
		t.Fatalf("Failed to execute alerts request: %v", err)
	}
	if respAlerts.StatusCode != fiber.StatusOK {
		t.Fatalf("Expected status 200, got %d", respAlerts.StatusCode)
	}

	var resAlerts struct {
		Status int                 `json:"status"`
		Count  int                 `json:"count"`
		Data   []entities.TMNFAlert `json:"data"`
	}
	bodyAlerts, _ := io.ReadAll(respAlerts.Body)
	if err := json.Unmarshal(bodyAlerts, &resAlerts); err != nil {
		t.Fatalf("Failed to decode alerts response: %v", err)
	}
	if resAlerts.Count != 2 {
		t.Fatalf("Expected 2 active alerts, got %d", resAlerts.Count)
	}

	// 2. ทดสอบ GET /api/v1/mnf/zone/DMA-KN-01 (โซนท่อแตกฉับพลัน)
	reqKN := httptest.NewRequest(http.MethodGet, "/api/v1/mnf/zone/DMA-KN-01", nil)
	respKN, err := app.Test(reqKN)
	if err != nil {
		t.Fatalf("Failed to execute request for DMA-KN-01: %v", err)
	}
	if respKN.StatusCode != fiber.StatusOK {
		t.Fatalf("Expected status 200, got %d", respKN.StatusCode)
	}

	var resKN struct {
		Status int                `json:"status"`
		Data   entities.TMNFRecord `json:"data"`
	}
	bodyKN, _ := io.ReadAll(respKN.Body)
	if err := json.Unmarshal(bodyKN, &resKN); err != nil {
		t.Fatalf("Failed to decode DMA-KN-01 response: %v", err)
	}
	if resKN.Data.Status != "BURST_ALARM" {
		t.Fatalf("Expected status BURST_ALARM, got %s", resKN.Data.Status)
	}
	if resKN.Data.PressureDropBar < 0.5 {
		t.Fatalf("Expected pressure drop >= 0.5 bar for burst, got %f", resKN.Data.PressureDropBar)
	}

	// 3. ทดสอบ GET /api/v1/mnf/summary (สถิติภาพรวมความสูญเสีย)
	reqSummary := httptest.NewRequest(http.MethodGet, "/api/v1/mnf/summary", nil)
	respSummary, err := app.Test(reqSummary)
	if err != nil {
		t.Fatalf("Failed to execute summary request: %v", err)
	}
	if respSummary.StatusCode != fiber.StatusOK {
		t.Fatalf("Expected status 200 for summary, got %d", respSummary.StatusCode)
	}

	var resSummary struct {
		Status  int                       `json:"status"`
		Summary entities.TMNFFleetSummary `json:"summary"`
	}
	bodySummary, _ := io.ReadAll(respSummary.Body)
	if err := json.Unmarshal(bodySummary, &resSummary); err != nil {
		t.Fatalf("Failed to decode summary response: %v", err)
	}
	if resSummary.Summary.BurstCount != 1 {
		t.Fatalf("Expected 1 burst count, got %d", resSummary.Summary.BurstCount)
	}
	if resSummary.Summary.LeakCount != 1 {
		t.Fatalf("Expected 1 leak count, got %d", resSummary.Summary.LeakCount)
	}

	// 4. ทดสอบ Dynamic Fallback บนโซนใหม่: GET /api/v1/mnf/zone/DMA-03
	reqDMA03 := httptest.NewRequest(http.MethodGet, "/api/v1/mnf/zone/DMA-03", nil)
	respDMA03, _ := app.Test(reqDMA03)
	if respDMA03.StatusCode != fiber.StatusOK {
		t.Fatalf("Expected status 200 for DMA-03 fallback, got %d", respDMA03.StatusCode)
	}
}
