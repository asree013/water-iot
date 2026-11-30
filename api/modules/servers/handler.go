package servers

import (
	_sseController "api/modules/server_send_event/controller"
	_waterDataHttp "api/modules/water_data/controllers"
	_waterDataRepository "api/modules/water_data/repository"
	_waterDataUseCase "api/modules/water_data/usecases"

	_dmazoneHttp "api/modules/dma_zone/controller"
	_dmazoneRepository "api/modules/dma_zone/repository"
	_dmazoneUseCase "api/modules/dma_zone/usecase"

	_pipeAssetHttp "api/modules/pipe_asset/controller"
	_pipeAssetRepository "api/modules/pipe_asset/repository"
	_pipeAssetUseCase "api/modules/pipe_asset/usecase"

	_leakageIncidentHttp "api/modules/leakage_incident/controller"
	_leakageIncidentRepository "api/modules/leakage_incident/repository"
	_leakageIncidentUseCase "api/modules/leakage_incident/usecase"

	_forecastHttp "api/modules/forecast/controller"
	_forecastRepository "api/modules/forecast/repository"
	_forecastUseCase "api/modules/forecast/usecase"

	_pumpHttp "api/modules/pump_health/controller"
	_pumpRepository "api/modules/pump_health/repository"
	_pumpUseCase "api/modules/pump_health/usecase"

	_mnfHttp "api/modules/mnf_anomaly/controller"
	_mnfRepository "api/modules/mnf_anomaly/repository"
	_mnfUseCase "api/modules/mnf_anomaly/usecase"

	_ragHttp "api/modules/rag/controller"
	_ragUseCase "api/modules/rag/usecase"
	"api/pkg/database"

	"github.com/MarceloPetrucio/go-scalar-api-reference"
	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/gofiber/fiber/v2/middleware/recover"
)

func (s *Server) MapHandler() error {
	s.app.Use((recover.New()))
	s.app.Use(logger.New())
	s.app.Use(cors.New())

	s.app.Get("/health", func(c *fiber.Ctx) error {
		return c.Status(fiber.StatusOK).JSON(fiber.Map{
			"status":      "ok",
			"message":     "Water IOT API is Running",
			"status_code": fiber.StatusOK,
		})
	})

	s.app.Get("/docs", func(c *fiber.Ctx) error {
		htmlContent, err := scalar.ApiReferenceHTML(&scalar.Options{
			SpecURL: "./docs/swagger.json",
			CustomOptions: scalar.CustomOptions{
				PageTitle: "Water IoT API Reference",
			},
			DarkMode: true,
		})
		if err != nil {
			return err
		}
		c.Set("Content-Type", "text/html")
		return c.SendString(htmlContent)
	})

	v1 := s.app.Group("/api/v1")
	// route: /api/v1/water-data
	waterDataGroup := v1.Group("/water-data")
	waterDataRepository := _waterDataRepository.NewWaterDataRepository(s.db)
	waterDataUseCase := _waterDataUseCase.NewWaterDataUseCase(waterDataRepository)
	_waterDataHttp.NewWaterDataController(waterDataGroup, waterDataUseCase)

	// route: /api/v1/dma-zone
	dmazoneGroup := v1.Group("/dma-zone")
	dmazoneRepository := _dmazoneRepository.NewDMAZoneRepository(s.db)
	dmazoneUseCase := _dmazoneUseCase.NewDMAZoneUseCase(dmazoneRepository)
	_dmazoneHttp.NewDMAZoneController(dmazoneGroup, dmazoneUseCase)

	// route: /api/v1/pipe-asset
	pipeAssetGroup := v1.Group("/pipe-asset")
	pipeAssetRepository := _pipeAssetRepository.NewPipeAssetRepository(s.db)
	pipeAssetUseCase := _pipeAssetUseCase.NewPipeAssetUseCase(pipeAssetRepository)
	_pipeAssetHttp.NewPipeAssetController(pipeAssetGroup, pipeAssetUseCase)

	// route: /api/v1/leakage-incident
	leakageIncidentGroup := v1.Group("/leakage-incident")
	leakageIncidentRepository := _leakageIncidentRepository.NewLeakageIncidentRepository(s.db)
	leakageIncidentUseCase := _leakageIncidentUseCase.NewLeakageIncidentUseCase(leakageIncidentRepository)
	_leakageIncidentHttp.NewLeakageIncidentController(leakageIncidentGroup, leakageIncidentUseCase)

	// route: /api/v1/mock-data/seed
	v1.Post("/mock-data/seed", func(c *fiber.Ctx) error {
		if err := database.SeedAll(s.db); err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"status":  fiber.StatusInternalServerError,
				"message": "Failed to seed mock data",
				"error":   err.Error(),
			})
		}
		return c.Status(fiber.StatusOK).JSON(fiber.Map{
			"status":  fiber.StatusOK,
			"message": "Mock data seeded successfully for สงขลา, เพชรบุรี, กาญจนบุรี, กทม",
		})
	})

	// route: /api/v1/forecast
	forecastGroup := v1.Group("/forecast")
	forecastRepository := _forecastRepository.NewForecastRepository(s.db)
	forecastUseCase := _forecastUseCase.NewForecastUseCase(forecastRepository)
	_forecastHttp.NewForecastController(forecastGroup, forecastUseCase)

	// route: /api/v1/pump
	pumpGroup := v1.Group("/pump")
	pumpRepository := _pumpRepository.NewPumpRepository(s.db)
	pumpUseCase := _pumpUseCase.NewPumpUseCase(pumpRepository)
	_pumpHttp.NewPumpController(pumpGroup, pumpUseCase)

	// route: /api/v1/mnf
	mnfGroup := v1.Group("/mnf")
	mnfRepository := _mnfRepository.NewMNFRepository(s.db)
	mnfUseCase := _mnfUseCase.NewMNFUseCase(mnfRepository)
	_mnfHttp.NewMNFController(mnfGroup, mnfUseCase)

	// route: /api/v1/rag
	ragGroup := v1.Group("/rag")
	ragUseCase := _ragUseCase.NewRAGUseCase()
	_ragHttp.NewRAGController(ragGroup, ragUseCase)

	// route: /api/v1/sse-water-data
	sseGroup := v1.Group("/sse-water-data")
	_sseController.NewSSEController(sseGroup, s.sseUseCase)

	s.app.Use(func(c *fiber.Ctx) error {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"status":      "Not Found",
			"status_code": fiber.StatusNotFound,
			"message":     "error, endpoint not found",
			"result":      nil,
		})
	})

	return nil
}
