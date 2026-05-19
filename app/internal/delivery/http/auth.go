package handlers

import (
	"errors"
	"net/http"

	"github.com/Ti28282/diploma/app/internal/models"
	"github.com/Ti28282/diploma/app/internal/pkg"
	"github.com/Ti28282/diploma/app/internal/storage"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Handler struct {
	db       *gorm.DB
	messages *storage.MessageStore
}

func NewHandler(db *gorm.DB, messages *storage.MessageStore) *Handler {
	return &Handler{db: db, messages: messages}
}

func (h *Handler) RegisterRoutes(router *gin.Engine) {
	router.GET("/", h.InfoAPI)
	router.GET("/health", h.Health)

	v1 := router.Group("/v1")
	{
		v1.POST("/login", h.Login)
		v1.POST("/register", h.Register)
		v1.GET("/conversations/:id/messages", h.ListMessages)
		v1.POST("/conversations/:id/messages", h.CreateMessage)
	}
}

func (h *Handler) InfoAPI(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"service": "ahtam messenger backend"})
}

func (h *Handler) Health(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}

func (h *Handler) Login(c *gin.Context) {
	var req models.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	err := h.db.Where("login = ? AND active = ?", req.Login, true).First(&user).Error
	if errors.Is(err, gorm.ErrRecordNotFound) || !pkg.CheckPassword(req.Password, user.PasswordHash) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid login or password"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "database error"})
		return
	}

	c.JSON(http.StatusOK, models.AuthResponse{Success: true, User: user})
}

func (h *Handler) Register(c *gin.Context) {
	var req models.RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	err := h.db.Where("login = ?", req.Login).First(&user).Error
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

	user = models.User{
		Login:        req.Login,
		PasswordHash: passwordHash,
		Active:       true,
	}

	if err := h.db.Create(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create user"})
		return
	}

	c.JSON(http.StatusCreated, models.AuthResponse{Success: true, User: user})
}

func (h *Handler) ListMessages(c *gin.Context) {
	messages, err := h.messages.List(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load messages"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"messages": messages})
}

func (h *Handler) CreateMessage(c *gin.Context) {
	var req models.MessageRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	sender := c.GetHeader("X-User-Login")
	if sender == "" {
		sender = "anonymous"
	}

	message, err := h.messages.Create(c.Param("id"), sender, req.Text)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to save message"})
		return
	}

	c.JSON(http.StatusCreated, message)
}
