export interface User {
  id: string
  username: string
  email?: string
  role: string
  created_at?: string
}

export interface Room {
  id: string
  name: string
  description: string
  isPrivate: boolean
  createdBy: string | null
  createdAt: string
  memberCount: number
  isMember: boolean
}

export interface Member {
  id: string
  username: string
  role: string
  joinedAt: string
  isOnline: boolean
}

export interface Message {
  id: string
  roomId: string
  text: string
  type: 'text' | 'system'
  createdAt: string
  sender: {
    userId: string
    username: string
    role: string
  }
}

export interface AuthResponse {
  token: string
  user: User
}

export interface MessagesResponse {
  messages: Message[]
  hasMore: boolean
  nextCursor: string | null
}

// WebSocket event types
export type WSEvent =
  | NewMessageEvent
  | UserJoinedEvent
  | UserLeftEvent
  | TypingEvent
  | MessageDeletedEvent
  | ErrorEvent
  | PongEvent

export interface NewMessageEvent {
  type: 'new_message'
  message: Message
}

export interface UserJoinedEvent {
  type: 'user_joined'
  user: { userId: string; username: string; role: string }
}

export interface UserLeftEvent {
  type: 'user_left'
  user: { userId: string; username: string }
}

export interface TypingEvent {
  type: 'typing_indicator'
  username: string
  isTyping: boolean
}

export interface MessageDeletedEvent {
  type: 'message_deleted'
  messageId: string
}

export interface ErrorEvent {
  type: 'error'
  message: string
}

export interface PongEvent {
  type: 'pong'
}
