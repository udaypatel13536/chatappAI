import { useRef, useEffect } from 'react'
import { useChat } from '../context/ChatContext'
import { useScrollPaginator } from '../hooks/useScrollPaginator'
import { MessageBubble } from './MessageBubble'

interface Props { onLoadOlder: () => Promise<void> }

export function MessageList({ onLoadOlder }: Props) {
  const { messages, hasMore } = useChat()
  const containerRef = useRef<HTMLDivElement>(null!)
  const bottomRef    = useRef<HTMLDivElement>(null!)

  useScrollPaginator(containerRef, onLoadOlder, hasMore)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  return (
    <div ref={containerRef}
      className="flex-1 overflow-y-auto p-4 space-y-1">
      {hasMore && (
        <div className="text-center py-2">
          <button onClick={onLoadOlder}
            className="text-xs text-blue-400 hover:text-blue-300">
            Load older messages
          </button>
        </div>
      )}
      {messages.map((msg, i) => {
        const showDate = i === 0 ||
          new Date(msg.createdAt).toDateString() !==
          new Date(messages[i-1].createdAt).toDateString()
        return (
          <div key={msg.id}>
            {showDate && (
              <div className="flex justify-center my-3">
                <span className="text-xs text-gray-500 bg-gray-800 px-3 py-0.5 rounded-full">
                  {new Date(msg.createdAt).toLocaleDateString()}
                </span>
              </div>
            )}
            <MessageBubble message={msg} />
          </div>
        )
      })}
      <div ref={bottomRef} />
    </div>
  )
}
