import { useEffect, useRef, useCallback } from 'react'
import type { WSEvent } from '../types'

const WS_BASE = import.meta.env.VITE_WS_URL || 'ws://localhost:3000'

interface Options {
  token: string
  roomId: string
  onEvent: (e: WSEvent) => void
}

export function useWebSocket({ token, roomId, onEvent }: Options) {
  const wsRef = useRef<WebSocket | null>(null)
  const onEventRef = useRef(onEvent)
  onEventRef.current = onEvent

  const retryRef = useRef(0)
  const maxRetries = 10

  useEffect(() => {
    if (!token || !roomId) return

    let destroyed = false

    function connect() {
      if (destroyed) return

      const url = `${WS_BASE}/ws?token=${encodeURIComponent(token)}&roomId=${encodeURIComponent(roomId)}`
      const ws = new WebSocket(url)
      wsRef.current = ws

      // Heartbeat ping every 25s
      let heartbeat: number

      ws.onopen = () => {
        console.log('WS connected')
        retryRef.current = 0
        heartbeat = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ping' }))
          }
        }, 25000)
      }

      ws.onmessage = (ev) => {
        try {
          const data = JSON.parse(ev.data) as WSEvent
          if (data.type === 'pong') return
          onEventRef.current(data)
        } catch {
          // ignore parse errors
        }
      }

      ws.onclose = () => {
        clearInterval(heartbeat)
        if (destroyed) return
        // Exponential backoff reconnect
        const delay = Math.min(1000 * 2 ** retryRef.current, 30000)
        retryRef.current = Math.min(retryRef.current + 1, maxRetries)
        console.log(`WS closed, reconnecting in ${delay}ms`)
        setTimeout(connect, delay)
      }

      ws.onerror = (err) => {
        console.error('WS error', err)
        ws.close()
      }
    }

    connect()

    return () => {
      destroyed = true
      wsRef.current?.close()
    }
  }, [token, roomId])

  const send = useCallback((payload: object) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload))
    }
  }, [])

  return { send }
}
