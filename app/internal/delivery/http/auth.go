package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/gofiber/fiber/v3/log"
)

func LoginHandler(c *gin.Context) {
	// login get from db Login and filter

	log.Info("Test Login handler")

	c.JSON(http.StatusOK, gin.H{
		"message": "save",
	})

}

func RegisterHandler(c *gin.Context) {
	// check exists user for login

	// create this user and return time when user was created

	c.String(http.StatusOK, "Success")

}
