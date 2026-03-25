import { useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth }    from '../context/AuthContext'
import { useChat }    from '../context/ChatContext'
import { useWebSocket }    from '../ws/useWebSocket'
import { useMessages }     from '../hooks/useMessages'
import { useTyping }       from '../hooks/useTyping'
import { roomsApi }        from '../api/api'
import { MessageList }    from '../components/MessageList'
import { InputBar }       from '../components/InputBar'
import { MemberSidebar }  from '../components/MemberSidebar'
import type { WSEvent, NewMessageEvent,
  UserJoinedEvent, UserLeftEvent, TypingEvent } from '../types'

export function ChatPage() {
  const { roomId = '' } = useParams<{ roomId: string }>()
  const { token, user }        = useAuth()
  const navigate = useNavigate()
  const chat             = useChat()
  const { loadInitial, loadOlder } = useMessages(roomId)

  const onEvent = useCallback((e: WSEvent) => {
    switch (e.type) {
      case 'new_message':
        chat.appendMessage((e as NewMessageEvent).message)
        break
      case 'user_joined':
        chat.addMember({ ...(e as UserJoinedEvent).user, isOnline: true } as never)
        break
      case 'user_left':
        chat.setMemberOnline((e as UserLeftEvent).user.userId, false)
        break
      case 'typing_indicator': {
        const { username, isTyping } = e as TypingEvent
        if (username !== user?.username) {
          chat.setTyping(username, isTyping)
        }
        break
      }
      case 'message_deleted':
        chat.removeMessage((e as { messageId: string }).messageId)
        break
    }
  }, [chat, user?.username])

  const { send } = useWebSocket({
    token: token!, roomId, onEvent
  })

  const { onKeyDown, onSend: stopTyping } = useTyping(send, roomId)

  useEffect(() => {
    loadInitial()
    roomsApi.getMembers(roomId).then(chat.setMembers)
  }, [roomId])

  const handleSend = (text: string) => {
    send({ type: 'send_message', text })
    stopTyping()
  }

  return (
    <div className="flex h-screen bg-gray-900">
      {/* Header bar */}
      <div className="flex flex-col flex-1 min-w-0">
        <div className="flex items-center justify-between px-4 py-3 bg-gray-800 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/rooms')}
              className="text-gray-400 hover:text-white transition-colors">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
              </svg>
            </button>
            <h2 className="text-white font-semibold">
              {chat.room?.name || 'Chat Room'}
            </h2>
          </div>
          <p className="text-xs text-gray-400">
            {chat.members.filter(m => m.isOnline).length} online
          </p>
        </div>

        <MessageList onLoadOlder={loadOlder} />

        {chat.typingUsers.length > 0 && (
          <p className="px-4 py-1 text-xs text-gray-400 italic">
            {chat.typingUsers.join(', ')} {chat.typingUsers.length === 1
              ? 'is' : 'are'} typing...
          </p>
        )}
        <InputBar onSend={handleSend} onTyping={onKeyDown} />
      </div>
      <MemberSidebar />
    </div>
  )
}
