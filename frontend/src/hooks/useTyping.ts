import { useRef, useCallback } from 'react'

export function useTyping(
  send: (payload: object) => void,
  roomId: string
) {
  const timer    = useRef<number>(0)
  const isTyping = useRef(false)

  const onKeyDown = useCallback(() => {
    if (!isTyping.current) {
      isTyping.current = true
      send({ type: 'typing_start', roomId })
    }
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      isTyping.current = false
      send({ type: 'typing_stop', roomId })
    }, 3000)
  }, [send, roomId])

  const onSend = useCallback(() => {
    clearTimeout(timer.current)
    isTyping.current = false
    send({ type: 'typing_stop', roomId })
  }, [send, roomId])

  return { onKeyDown, onSend }
}
