package main

import (
	"net/http"
	"os"
	"time"

	"github.com/Ti28282/diploma/app/internal/config"
	handlers "github.com/Ti28282/diploma/app/internal/delivery/http"
	"github.com/Ti28282/diploma/app/internal/storage"
	"github.com/gin-gonic/gin"
)

func main() {
	db, err := config.Connection()

	if err != nil {
		panic("failed to connect to database: " + err.Error())
	}

	sqlDB, err := db.DB()
	if err != nil {
		panic(err)
	}

	sqlDB.SetMaxOpenConns(25)
	sqlDB.SetMaxIdleConns(10)
	sqlDB.SetConnMaxLifetime(time.Hour)

	router := gin.Default()
	router.Use(cors())

	messageStore, err := storage.NewMessageStore()
	if err != nil {
		panic("failed to connect to cassandra: " + err.Error())
	}
	defer messageStore.Close()

	handler := handlers.NewHandler(db, messageStore)
	handler.RegisterRoutes(router)

	tlsCertFile := os.Getenv("TLS_CERT_FILE")
	tlsKeyFile := os.Getenv("TLS_KEY_FILE")
	if tlsCertFile != "" && tlsKeyFile != "" {
		if err := router.RunTLS(":8080", tlsCertFile, tlsKeyFile); err != nil {
			panic(err)
		}
		return
	}

	if err := router.Run(":8080"); err != nil {
		panic(err)
	}
}

func cors() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", os.Getenv("CORS_ALLOWED_ORIGIN"))
		if os.Getenv("CORS_ALLOWED_ORIGIN") == "" {
			c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		}
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, X-User-Login")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")

		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}

		c.Next()
	}
}
