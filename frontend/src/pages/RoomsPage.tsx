import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { roomsApi } from '../api/api'
import type { Room } from '../types'

export function RoomsPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    roomsApi.list()
      .then(setRooms)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const handleJoin = async (room: Room) => {
    if (!room.isMember) {
      await roomsApi.join(room.id)
    }
    navigate(`/rooms/${room.id}`)
  }

  const handleCreate = async () => {
    if (!newName.trim()) return
    setCreating(true)
    try {
      const room = await roomsApi.create(newName.trim())
      setRooms(prev => [...prev, room])
      setNewName('')
    } catch (err) {
      console.error(err)
    } finally { setCreating(false) }
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-2xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Chat Rooms</h1>
            <p className="text-sm text-gray-400">
              Welcome, <span className="text-blue-400">{user?.username}</span>
            </p>
          </div>
          <button onClick={logout}
            className="text-sm text-gray-400 hover:text-white transition-colors">
            Logout
          </button>
        </div>

        {/* Create Room */}
        <div className="flex gap-2 mb-6">
          <input
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCreate()}
            placeholder="New room name..."
            className="flex-1 bg-gray-800 text-white px-4 py-2.5 rounded-lg
              text-sm outline-none border border-gray-700 focus:border-blue-500"
          />
          <button onClick={handleCreate} disabled={creating || !newName.trim()}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50
              text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors">
            Create
          </button>
        </div>

        {/* Room List */}
        {loading ? (
          <p className="text-gray-400 text-center py-8">Loading rooms...</p>
        ) : rooms.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No rooms yet. Create one!</p>
        ) : (
          <div className="space-y-2">
            {rooms.map(room => (
              <div key={room.id}
                className="bg-gray-800 rounded-lg p-4 flex items-center justify-between
                  border border-gray-700 hover:border-gray-600 transition-colors">
                <div>
                  <h3 className="text-white font-medium">{room.name}</h3>
                  {room.description && (
                    <p className="text-gray-400 text-sm mt-0.5">{room.description}</p>
                  )}
                  <p className="text-gray-500 text-xs mt-1">
                    {room.memberCount} member{room.memberCount !== 1 ? 's' : ''}
                  </p>
                </div>
                <button onClick={() => handleJoin(room)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    room.isMember
                      ? 'bg-gray-700 text-blue-400 hover:bg-gray-600'
                      : 'bg-blue-600 text-white hover:bg-blue-500'
                  }`}>
                  {room.isMember ? 'Open' : 'Join'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
