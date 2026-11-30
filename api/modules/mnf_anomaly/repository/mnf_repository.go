package repository

import (
	"api/modules/entities"
	"errors"

	"gorm.io/gorm"
)

type MNFRepository struct {
	db *gorm.DB
}

func NewMNFRepository(db *gorm.DB) entities.TMNFRepo {
	return &MNFRepository{db: db}
}

func (r *MNFRepository) GetAllRecords() ([]entities.TMNFRecord, error) {
	var records []entities.TMNFRecord
	if err := r.db.Order("anomaly_score DESC").Find(&records).Error; err != nil {
		return nil, err
	}
	return records, nil
}

func (r *MNFRepository) GetRecordByDMA(dmaCode string) (entities.TMNFRecord, error) {
	var record entities.TMNFRecord
	if err := r.db.Where("dma_code = ?", dmaCode).Order("id DESC").First(&record).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return record, errors.New("mnf record not found")
		}
		return record, err
	}
	return record, nil
}

func (r *MNFRepository) GetActiveAlerts() ([]entities.TMNFAlert, error) {
	var alerts []entities.TMNFAlert
	if err := r.db.Order("created_at DESC").Find(&alerts).Error; err != nil {
		return nil, err
	}
	return alerts, nil
}

func (r *MNFRepository) SaveRecordsBatch(records []entities.TMNFRecord) error {
	if len(records) == 0 {
		return nil
	}
	return r.db.Create(&records).Error
}

func (r *MNFRepository) SaveAlertsBatch(alerts []entities.TMNFAlert) error {
	if len(alerts) == 0 {
		return nil
	}
	return r.db.Create(&alerts).Error
}
