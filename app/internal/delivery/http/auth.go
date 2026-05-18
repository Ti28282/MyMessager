package handlers

import (
	"errors"
	"net/http"

	main "github.com/Ti28282/diploma/app/cmd/server"
	"github.com/Ti28282/diploma/app/internal/config"
	"github.com/Ti28282/diploma/app/internal/models"
	"github.com/Ti28282/diploma/app/internal/pkg"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

var db, _ = config.Connection()

func LoginHandler(c *gin.Context) {
	var user models.User
	// JSON accept
	var req models.LoginRequest
	err := db.Where("login = ?", req.Login).First(&user).Error

	if err = c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
	})

}

func (RegisterHandler(c *gin.Context) {
	var req models.RegisterRequest
	// JSON accept
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	var user models.User
	err := db.Where("login = ?", req.Login).First(&user).Error
	if err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "user already exists"})
		return

	}
	if !errors.Is(err, gorm.ErrRecordNotFound) {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database error"})
		return
	}

	passwordHash, err := pkg.HashPassword(req.Password)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to hash password"})
		return

	}

	err = db.Create(&models.User{
		Login:        req.Login,
		PasswordHash: passwordHash,
		Active:       true,
	}).Error

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create user"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"success": true})

}
