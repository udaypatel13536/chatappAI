# Chat Application

A real-time chat application with Node.js/Express backend and React/TypeScript frontend.

## Tech Stack

**Backend:** Node.js, Express, WebSocket (ws), PostgreSQL, Redis, JWT  
**Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router

## Features

- User registration and login with JWT authentication
- Chat rooms (create, join, list)
- Real-time messaging via WebSocket
- Typing indicators
- Online/offline presence tracking (Redis)
- Member sidebar with online status
- Message history with cursor-based pagination
- Exponential backoff WebSocket reconnection
- Heartbeat ping every 25s to keep connections alive

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis 6+

## Setup

### 1. Database Setup

```bash
# Create PostgreSQL user and database
sudo -u postgres psql -c "CREATE USER chatuser WITH PASSWORD 'chatpass';"
sudo -u postgres psql -c "CREATE DATABASE chatdb OWNER chatuser;"

# Run schema
PGPASSWORD=chatpass psql -h localhost -U chatuser -d chatdb -f backend/db/schema.sql
```

### 2. Backend

```bash
cd backend
cp .env.example .env  # Edit with your database/redis credentials
npm install
npm start
```

Backend runs on `http://localhost:3000`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

### 4. Environment Variables

**Backend (.env):**
```
PORT=3000
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
DATABASE_URL=postgresql://chatuser:chatpass@localhost:5432/chatdb
REDIS_URL=redis://localhost:6379
```

**Frontend (.env):**
```
VITE_API_URL=http://localhost:3000
VITE_WS_URL=ws://localhost:3000
```

## Project Structure

```
chat-app/
├── backend/
│   ├── server.js          # Express + WebSocket server
│   ├── db/
│   │   ├── index.js       # PostgreSQL connection + queries
│   │   ├── redis.js       # Redis presence + typing
│   │   └── schema.sql     # Database schema
│   ├── middleware/
│   │   └── auth.js        # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js        # Register, login, me
│   │   ├── rooms.js       # CRUD rooms, members, online
│   │   └── messages.js    # Get messages (paginated), delete
│   └── ws/
│       └── handler.js     # WebSocket message handler
├── frontend/
│   ├── src/
│   │   ├── api/api.ts           # REST API wrapper
│   │   ├── ws/useWebSocket.ts   # WebSocket hook with reconnect
│   │   ├── context/
│   │   │   ├── AuthContext.tsx   # Auth state + JWT
│   │   │   └── ChatContext.tsx   # Messages, members, typing
│   │   ├── hooks/
│   │   │   ├── useMessages.ts   # Load/paginate messages
│   │   │   ├── useMembers.ts    # Fetch room members
│   │   │   ├── useTyping.ts     # Typing indicator debounce
│   │   │   └── useScrollPaginator.ts
│   │   ├── components/
│   │   │   ├── MessageBubble.tsx
│   │   │   ├── MessageList.tsx
│   │   │   ├── InputBar.tsx
│   │   │   └── MemberSidebar.tsx
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RoomsPage.tsx
│   │   │   └── ChatPage.tsx
│   │   ├── types/index.ts
│   │   └── App.tsx
│   └── .env
└── README.md
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| GET | /api/rooms | List all rooms |
| POST | /api/rooms | Create room |
| POST | /api/rooms/:id/join | Join room |
| GET | /api/rooms/:id/members | Get room members |
| GET | /api/rooms/:id/online | Get online users |
| GET | /api/rooms/:id/messages | Get messages (paginated) |
| DELETE | /api/rooms/:id/messages/:msgId | Delete message |

## WebSocket Events

**Client sends:** `send_message`, `typing_start`, `typing_stop`, `ping`  
**Server broadcasts:** `new_message`, `user_joined`, `user_left`, `typing_indicator`, `message_deleted`, `pong`

WebSocket URL: `ws://localhost:3000/ws?token=JWT&roomId=UUID`
