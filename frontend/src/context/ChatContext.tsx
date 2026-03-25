import { createContext, useContext, useState, useCallback,
         type ReactNode } from 'react'
import type { Message, Member, Room } from '../types'

interface ChatCtx {
  room:         Room | null
  messages:     Message[]
  members:      Member[]
  hasMore:      boolean
  cursor:       string | null
  typingUsers:  string[]
  setRoom:          (r: Room) => void
  setMessages:      (msgs: Message[], hm: boolean, c: string|null) => void
  prependMessages:  (msgs: Message[], hm: boolean, c: string|null) => void
  appendMessage:    (msg: Message) => void
  removeMessage:    (id: string) => void
  setMembers:       (m: Member[]) => void
  setMemberOnline:  (userId: string, online: boolean) => void
  addMember:        (m: Member) => void
  removeMember:     (userId: string) => void
  setTyping:        (username: string, isTyping: boolean) => void
}

const ChatContext = createContext<ChatCtx>(null!)

export function ChatProvider({ children }: { children: ReactNode }) {
  const [room,         setRoom]         = useState<Room|null>(null)
  const [messages,     setMsgs]         = useState<Message[]>([])
  const [members,      setMembersS]     = useState<Member[]>([])
  const [hasMore,      setHasMore]      = useState(false)
  const [cursor,       setCursor]       = useState<string|null>(null)
  const [typingUsers,  setTypingUsers]  = useState<string[]>([])

  const setMessages = useCallback((
    msgs: Message[], hm: boolean, c: string|null
  ) => { setMsgs(msgs); setHasMore(hm); setCursor(c) }, [])

  const prependMessages = useCallback((
    msgs: Message[], hm: boolean, c: string|null
  ) => { setMsgs(prev => [...msgs, ...prev]); setHasMore(hm); setCursor(c) }, [])

  const appendMessage  = useCallback((msg: Message) =>
    setMsgs(prev => [...prev, msg]), [])

  const removeMessage  = useCallback((id: string) =>
    setMsgs(prev => prev.filter(m => m.id !== id)), [])

  const setMembers     = useCallback((m: Member[]) => setMembersS(m), [])

  const setMemberOnline = useCallback((userId: string, online: boolean) =>
    setMembersS(prev => prev.map(m =>
      m.id === userId ? { ...m, isOnline: online } : m)), [])

  const addMember    = useCallback((m: Member) =>
    setMembersS(prev => [...prev.filter(x => x.id !== m.id), m]), [])

  const removeMember = useCallback((userId: string) =>
    setMembersS(prev => prev.filter(m => m.id !== userId)), [])

  const setTyping = useCallback((username: string, isTyping: boolean) =>
    setTypingUsers(prev =>
      isTyping ? [...new Set([...prev, username])]
               : prev.filter(u => u !== username)), [])

  return (
    <ChatContext.Provider value={{
      room, messages, members, hasMore, cursor, typingUsers,
      setRoom, setMessages, prependMessages, appendMessage, removeMessage,
      setMembers, setMemberOnline, addMember, removeMember, setTyping
    }}>
      {children}
    </ChatContext.Provider>
  )
}

export const useChat = () => useContext(ChatContext)
