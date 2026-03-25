import { useEffect } from 'react'
import { roomsApi } from '../api/api'
import { useChat } from '../context/ChatContext'

export function useMembers(roomId: string) {
  const { setMembers } = useChat()

  useEffect(() => {
    roomsApi.getMembers(roomId)
      .then(setMembers)
      .catch(err => console.error('useMembers:', err))
  }, [roomId, setMembers])
}
