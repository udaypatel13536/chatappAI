import { useCallback, useRef } from 'react'
import { messagesApi } from '../api/api'
import { useChat } from '../context/ChatContext'

export function useMessages(roomId: string) {
  const { setMessages, prependMessages, hasMore, cursor } = useChat()
  const loading = useRef(false)

  const loadInitial = useCallback(async () => {
    const { messages, hasMore, nextCursor } =
      await messagesApi.get(roomId, { limit: 20 })
    setMessages(messages, hasMore, nextCursor)
  }, [roomId, setMessages])

  const loadOlder = useCallback(async () => {
    if (!hasMore || loading.current || !cursor) return
    loading.current = true
    try {
      const { messages, hasMore: hm, nextCursor } =
        await messagesApi.get(roomId, { before: cursor, limit: 20 })
      prependMessages(messages, hm, nextCursor)
    } finally { loading.current = false }
  }, [roomId, hasMore, cursor, prependMessages])

  return { loadInitial, loadOlder, hasMore }
}
