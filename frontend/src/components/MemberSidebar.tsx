import { useChat } from '../context/ChatContext'
import type { Member } from '../types'

function MemberRow({ m }: { m: Member }) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-700 rounded">
      <div className="relative">
        <div className="w-8 h-8 rounded-full bg-blue-900 flex items-center
          justify-center text-xs font-bold text-blue-300">
          {m.username.slice(0,2).toUpperCase()}
        </div>
        <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full
          border-2 border-gray-800
          ${m.isOnline ? 'bg-green-400' : 'bg-gray-500'}`} />
      </div>
      <div>
        <p className="text-xs font-medium text-gray-200">{m.username}</p>
        <p className="text-[10px] text-gray-500">{m.role}</p>
      </div>
    </div>
  )
}

export function MemberSidebar() {
  const { members } = useChat()
  const online  = members.filter(m => m.isOnline)
  const offline = members.filter(m => !m.isOnline)

  return (
    <div className="w-52 bg-gray-800 border-l border-gray-700 flex flex-col">
      <div className="px-4 py-3 border-b border-gray-700">
        <p className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
          Members — {members.length}
        </p>
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        {online.length > 0 && (
          <>
            <p className="px-4 text-[10px] text-gray-500 uppercase mb-1">
              Online — {online.length}
            </p>
            {online.map(m => <MemberRow key={m.id} m={m} />)}
          </>
        )}
        {offline.length > 0 && (
          <>
            <p className="px-4 text-[10px] text-gray-500 uppercase mt-3 mb-1">
              Offline — {offline.length}
            </p>
            {offline.map(m => <MemberRow key={m.id} m={m} />)}
          </>
        )}
      </div>
    </div>
  )
}
