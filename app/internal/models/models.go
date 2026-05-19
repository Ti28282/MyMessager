package models

import (
	"time"

	"gorm.io/gorm"
)

type AuthRequest struct {
	Login    string `json:"login" binding:"required"`
	Password string `json:"password" binding:"required"`
}

type RegisterRequest struct {
	Login    string `json:"login" binding:"required,min=3,max=64"`
	Password string `json:"password" binding:"required,min=8"`
}

type LoginRequest struct {
	AuthRequest
}

type AuthResponse struct {
	Success bool `json:"success"`
	User    User `json:"user"`
}

type MessageRequest struct {
	Text string `json:"text" binding:"required,min=1,max=4000"`
}

type MessageResponse struct {
	ID             string    `json:"id"`
	ConversationID string    `json:"conversation_id"`
	SenderLogin    string    `json:"sender_login"`
	Text           string    `json:"text"`
	CreatedAt      time.Time `json:"created_at"`
}

type User struct {
	gorm.Model
	ID           uint   `gorm:"primaryKey" json:"id"`
	Login        string `gorm:"uniqueIndex;size:64;not null" json:"login"`
	PasswordHash string `gorm:"size:255;not null" json:"-"`
	Active       bool   `gorm:"not null;default:true" json:"active"`
}

type Conversation struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Title     string    `gorm:"size:128" json:"title"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type ConversationMember struct {
	ID             uint      `gorm:"primaryKey" json:"id"`
	ConversationID uint      `gorm:"index;not null" json:"conversation_id"`
	UserID         uint      `gorm:"index;not null" json:"user_id"`
	CreatedAt      time.Time `json:"created_at"`
}

type Message struct {
	ID             uint      `gorm:"primaryKey" json:"id"`
	ConversationID uint      `gorm:"index;not null" json:"conversation_id"`
	SenderID       uint      `gorm:"index;not null" json:"sender_id"`
	Ciphertext     string    `gorm:"type:text;not null" json:"ciphertext"`
	Nonce          string    `gorm:"size:128" json:"nonce,omitempty"`
	CreatedAt      time.Time `json:"created_at"`
}
