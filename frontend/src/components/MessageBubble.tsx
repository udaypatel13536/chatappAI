import type { Message } from '../types'
import { useAuth } from '../context/AuthContext'

const COLORS = ['#60a5fa','#f472b6','#34d399','#fb923c','#a78bfa','#facc15','#2dd4bf']
const colorFor = (name: string) =>
  COLORS[name.charCodeAt(0) % COLORS.length]

export function MessageBubble({ message }: { message: Message }) {
  const { user }  = useAuth()
  const isOwn     = message.sender.userId === user?.id
  const isSystem  = message.type === 'system'
  const time      = new Date(message.createdAt)
    .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  if (isSystem) return (
    <div className="flex justify-center my-2">
      <span className="text-xs text-gray-400 bg-gray-800 px-3 py-1 rounded-full">
        {message.text}
      </span>
    </div>
  )

  return (
    <div className={`flex flex-col mb-1 ${isOwn ? 'items-end' : 'items-start'}`}>
      {!isOwn && (
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs font-semibold"
            style={{ color: colorFor(message.sender.username) }}>
            {message.sender.username}
          </span>
          <span className="text-[10px] text-gray-500">{time}</span>
        </div>
      )}
      <div className={[
        'max-w-xs lg:max-w-md px-4 py-2 rounded-2xl text-sm break-words',
        isOwn
          ? 'bg-blue-600 text-white rounded-tr-sm'
          : 'bg-gray-700 text-gray-100 rounded-tl-sm'
      ].join(' ')}>
        {message.text}
      </div>
      {isOwn && (
        <span className="text-[10px] text-gray-500 mt-0.5">{time}</span>
      )}
    </div>
  )
}
