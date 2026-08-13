# Microservices Architecture with Node.js, NATS, and PostgreSQL

This is a production-ready, microservices-based system consisting of two backend services and one API Gateway, fully containerized using Docker Compose.

## System Architecture

```mermaid
sequenceDiagram
    participant Client
    participant APIGateway as API Gateway
    participant NATS_RPC as NATS (Request-Reply)
    participant UserService as User Service
    participant DB as PostgreSQL
    participant NATS_JS as NATS JetStream (Pub/Sub)
    participant NotificationService as Notification Service

    %% Registration Flow
    Client->>APIGateway: POST /api/v1/auth/register
    APIGateway->>NATS_RPC: Request: `user.rpc.register`
    NATS_RPC->>UserService: Forward Payload
    UserService->>DB: Save User (hashed password)
    DB-->>UserService: User Created
    UserService->>NATS_JS: Publish `user.created` event
    UserService-->>NATS_RPC: Reply: JWT + User Payload
    NATS_RPC-->>APIGateway: Forward Reply
    APIGateway-->>Client: 201 Created (Token + User)

    %% Async Notification Flow
    NATS_JS->>NotificationService: Consume `user.created` event
    NotificationService->>NotificationService: Idempotency Check
    NotificationService->>NotificationService: Mock Email Delivery Log
    NotificationService-->>NATS_JS: Acknowledge (msg.ack())
```

## Setup Instructions

### Prerequisites
- Docker and Docker Compose installed on your system.

### Configuration
1. Copy the environment variables template:
```bash
cp .env.example .env
```
2. Adjust the values in `.env` if necessary.

### Execution
Run the complete stack using Docker Compose:
```bash
docker compose up --build
```

This command will:
- Start PostgreSQL and NATS (JetStream enabled).
- Build and start the `user-service`, wait for DB readiness, and auto-run database migrations.
- Build and start the `notification-service`.
- Build and start the `api-gateway` on port `3000`.

## API Documentation

### 1. User Registration (Public)
Creates a new user account and returns a JWT.

**Request:**
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password123!",
    "fullName": "Test User"
  }'
```

*(Note for Windows CMD users: You need to escape the inner double quotes and use double quotes on the outside like this:)*
```cmd
curl -X POST http://localhost:3000/api/v1/auth/register -H "Content-Type: application/json" -d "{\"email\": \"test@example.com\", \"password\": \"Password123!\", \"fullName\": \"Test User\"}"
```

**Response (201 Created):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsIn...",
  "user": {
    "id": 1,
    "email": "test@example.com",
    "fullName": "Test User",
    "createdAt": "2023-10-27T10:00:00.000Z"
  }
}
```

### 2. User Login (Public)
Authenticates a user and returns a JWT.

**Request:**
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password123!"
  }'
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsIn...",
  "user": {
    "id": 1,
    "email": "test@example.com",
    "fullName": "Test User",
    "createdAt": "2023-10-27T10:00:00.000Z"
  }
}
```

### 3. Fetch Profile (Protected)
Retrieves the profile of the currently authenticated user.

**Request:**
```bash
curl -X GET http://localhost:3000/api/v1/users/me \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"
```

**Response (200 OK):**
```json
{
  "user": {
    "id": 1,
    "email": "test@example.com",
    "fullName": "Test User",
    "createdAt": "2023-10-27T10:00:00.000Z"
  }
}
```

## Verification & Testing

To verify the asynchronous `user.created` event delivery to the Notification Service, open a new terminal window and watch the live logs:

```bash
docker compose logs -f notification-service
```

When you perform a successful User Registration, you should see structured log output confirming the mock email delivery.
