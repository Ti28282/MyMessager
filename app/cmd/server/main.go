package main

import (
	"net/http"
	"os"
	"time"

	"github.com/Ti28282/diploma/app/internal/config"
	handlers "github.com/Ti28282/diploma/app/internal/delivery/http"
	"github.com/gin-gonic/gin"
	_ "github.com/lib/pq"
	"gorm.io/gorm"
)

// Backend MicroService For Authorization user
//

type AuthHandler struct {
	db *gorm.DB
}

func NewAuthHandler(db *gorm.DB) *AuthHandler {
	return &AuthHandler{db: db}
}

func InfoApi(c *gin.Context) {
	c.String(http.StatusOK, "test")
}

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

	router.GET("/", InfoApi)

	v1 := router.Group("v1")

	{
		v1.POST("/login", handlers.LoginHandler)
		v1.POST("/register", handlers.RegisterHandler)

	}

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
