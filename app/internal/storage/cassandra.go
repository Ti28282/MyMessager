package storage

import (
	"os"
	"strings"
	"time"

	"github.com/Ti28282/diploma/app/internal/models"
	"github.com/gocql/gocql"
)

type MessageStore struct {
	session *gocql.Session
}

func NewMessageStore() (*MessageStore, error) {
	hosts := strings.Split(env("CASSANDRA_HOSTS", "127.0.0.1"), ",")
	keyspace := env("CASSANDRA_KEYSPACE", "messenger")

	cluster := gocql.NewCluster(hosts...)
	cluster.Consistency = gocql.Quorum
	cluster.Timeout = 20 * time.Second

	systemSession, err := cluster.CreateSession()
	if err != nil {
		return nil, err
	}
	defer systemSession.Close()

	if err := systemSession.Query(`CREATE KEYSPACE IF NOT EXISTS ` + keyspace + ` WITH replication = {'class': 'SimpleStrategy', 'replication_factor': 1}`).Exec(); err != nil {
		return nil, err
	}

	cluster.Keyspace = keyspace
	session, err := cluster.CreateSession()
	if err != nil {
		return nil, err
	}

	store := &MessageStore{session: session}
	if err := store.migrate(); err != nil {
		session.Close()
		return nil, err
	}

	return store, nil
}

func (s *MessageStore) Close() {
	if s != nil && s.session != nil {
		s.session.Close()
	}
}

func (s *MessageStore) Create(conversationID string, senderLogin string, text string) (models.MessageResponse, error) {
	message := models.MessageResponse{
		ID:             gocql.TimeUUID().String(),
		ConversationID: conversationID,
		SenderLogin:    senderLogin,
		Text:           text,
		CreatedAt:      time.Now().UTC(),
	}

	err := s.session.Query(
		`INSERT INTO messages_by_conversation (conversation_id, created_at, id, sender_login, text) VALUES (?, ?, ?, ?, ?)`,
		message.ConversationID,
		message.CreatedAt,
		message.ID,
		message.SenderLogin,
		message.Text,
	).Exec()

	return message, err
}

func (s *MessageStore) List(conversationID string) ([]models.MessageResponse, error) {
	iter := s.session.Query(
		`SELECT id, conversation_id, sender_login, text, created_at FROM messages_by_conversation WHERE conversation_id = ? LIMIT 100`,
		conversationID,
	).Iter()

	messages := make([]models.MessageResponse, 0)
	var message models.MessageResponse
	for iter.Scan(&message.ID, &message.ConversationID, &message.SenderLogin, &message.Text, &message.CreatedAt) {
		messages = append(messages, message)
		message = models.MessageResponse{}
	}

	return messages, iter.Close()
}

func (s *MessageStore) migrate() error {
	return s.session.Query(`
		CREATE TABLE IF NOT EXISTS messages_by_conversation (
			conversation_id text,
			created_at timestamp,
			id text,
			sender_login text,
			text text,
			PRIMARY KEY ((conversation_id), created_at, id)
		) WITH CLUSTERING ORDER BY (created_at ASC, id ASC)
	`).Exec()
}

func env(key string, fallback string) string {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}
	return value
}
