package entities

import "time"

// TMNFRecord ข้อมูลบันทึกการไหลของน้ำประปาช่วงกลางคืน (Minimum Night Flow 02:00-04:00 น.)
type TMNFRecord struct {
	ID                         uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	DMACode                    string    `gorm:"type:varchar(50);index" json:"dma_code"`
	DMAName                    string    `gorm:"type:varchar(255)" json:"dma_name"`
	RecordDate                 string    `gorm:"type:varchar(20);index" json:"record_date"`
	MeasuredMNFM3H             float64   `json:"measured_mnf_m3_h"`
	BaselineMNFM3H             float64   `json:"baseline_mnf_m3_h"`
	LegitimateNightConsumption float64   `json:"legitimate_night_consumption"`
	EstimatedLeakageM3H        float64   `json:"estimated_leakage_m3_h"`
	EstimatedLeakageM3Day      float64   `json:"estimated_leakage_m3_day"`
	NightPressureBar           float64   `json:"night_pressure_bar"`
	TargetPressureBar          float64   `json:"target_pressure_bar"`
	PressureDropBar            float64   `json:"pressure_drop_bar"`
	DeviationPercent           float64   `json:"deviation_percent"`
	AnomalyScore               float64   `json:"anomaly_score"`                     // 0.0 - 1.0
	Status                     string    `gorm:"type:varchar(50)" json:"status"`    // NORMAL, SUSPECTED_LEAK, CONFIRMED_LEAK, BURST_ALARM
	Severity                   string    `gorm:"type:varchar(50)" json:"severity"`  // LOW, MEDIUM, HIGH, CRITICAL
	AlertType                  string    `gorm:"type:varchar(50)" json:"alert_type"`// NORMAL, SUSPECTED_LEAK, BACKGROUND_LEAK, SUDDEN_BURST
	AlertID                    string    `gorm:"type:varchar(100)" json:"alert_id"`
	RecommendedAction          string    `gorm:"type:text" json:"recommended_action"`
	IsActiveAlert              bool      `json:"is_active_alert"`
	CreatedAt                  time.Time `json:"created_at"`
}

// TMNFAlert ข้อมูลการแจ้งเตือนเหตุผิดปกติน้ำรั่ว/ท่อแตกช่วงกลางคืน (Active Alarms)
type TMNFAlert struct {
	ID                  uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	AlertID             string    `gorm:"type:varchar(100);uniqueIndex" json:"alert_id"`
	DMACode             string    `gorm:"type:varchar(50);index" json:"dma_code"`
	DMAName             string    `gorm:"type:varchar(255)" json:"dma_name"`
	Status              string    `gorm:"type:varchar(50)" json:"status"`
	Severity            string    `gorm:"type:varchar(50)" json:"severity"`
	AlertType           string    `gorm:"type:varchar(50)" json:"alert_type"`
	DeviationPercent    float64   `json:"deviation_percent"`
	EstimatedLeakageM3H float64   `json:"estimated_leakage_m3_h"`
	PressureDropBar     float64   `json:"pressure_drop_bar"`
	RecommendedAction   string    `gorm:"type:text" json:"recommended_action"`
	CreatedAt           time.Time `json:"created_at"`
}

// TMNFFleetSummary สถิติภาพรวมสถานะการรั่วไหลทั้งระบบสำหรับ Executive Dashboard
type TMNFFleetSummary struct {
	TotalZonesMonitored        int         `json:"total_zones_monitored"`
	ActiveAlertsCount          int         `json:"active_alerts_count"`
	BurstCount                 int         `json:"burst_count"`
	LeakCount                  int         `json:"leak_count"`
	SuspectedCount             int         `json:"suspected_count"`
	NormalCount                int         `json:"normal_count"`
	TotalEstimatedLossRateM3H  float64     `json:"total_estimated_loss_rate_m3_h"`
	TotalEstimatedLossM3Day    float64     `json:"total_estimated_loss_m3_day"`
	TORStandard                string      `json:"tor_standard"`
	Alerts                     []TMNFAlert `json:"alerts,omitempty"`
}

type TMNFRepo interface {
	GetAllRecords() ([]TMNFRecord, error)
	GetRecordByDMA(dmaCode string) (TMNFRecord, error)
	GetActiveAlerts() ([]TMNFAlert, error)
	SaveRecordsBatch(records []TMNFRecord) error
	SaveAlertsBatch(alerts []TMNFAlert) error
}

type TMNFUseCase interface {
	GetActiveAlerts() ([]TMNFAlert, error)
	GetZoneMNF(dmaCode string) (TMNFRecord, error)
	GetMNFSummary() (TMNFFleetSummary, error)
}
