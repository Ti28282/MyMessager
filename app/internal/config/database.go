package config

import (
	"fmt"

	"github.com/Ti28282/diploma/app/internal/models"
	_ "github.com/lib/pq"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

type DBConfig struct {
	Host     string
	Port     int
	User     string
	Password string
	DBName   string
}

func BuildDsn(cfg DBConfig) string {

	return fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%d sslmode=disable TimeZone=UTC",
		cfg.Host, cfg.User, cfg.Password, cfg.DBName, cfg.Port)
}

func Connection() (db *gorm.DB, err error) {
	cfg := DBConfig{
		Host:     "127.0.0.1",
		Port:     5434,
		User:     "postgres",
		Password: "root",
		DBName:   "testdb",
	}

	dsn := BuildDsn(cfg)
	db, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		return db, err
	}

	db.AutoMigrate(&models.User{})
	return db, nil
}
