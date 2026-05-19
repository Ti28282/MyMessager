package config

import (
	"fmt"
	"os"
	"strconv"

	"github.com/Ti28282/diploma/app/internal/models"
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
		Host:     env("POSTGRES_HOST", "127.0.0.1"),
		Port:     envInt("POSTGRES_PORT", 5432),
		User:     env("POSTGRES_USER", "postgres"),
		Password: env("POSTGRES_PASSWORD", "root"),
		DBName:   env("POSTGRES_DB", "testdb"),
	}

	dsn := BuildDsn(cfg)
	db, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		return db, err
	}

	db.AutoMigrate(&models.User{})
	return db, nil
}

func env(key string, fallback string) string {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}
	return value
}

func envInt(key string, fallback int) int {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}

	parsed, err := strconv.Atoi(value)
	if err != nil {
		return fallback
	}

	return parsed
}
