FROM golang:1.25-alpine AS builder

WORKDIR /src

COPY go.mod go.sum ./
RUN go mod download

COPY app ./app
RUN CGO_ENABLED=0 GOOS=linux go build -o /bin/ahtam-backend ./app/cmd/server

FROM alpine:3.22

WORKDIR /app
COPY --from=builder /bin/ahtam-backend /app/ahtam-backend

EXPOSE 8080

CMD ["/app/ahtam-backend"]
