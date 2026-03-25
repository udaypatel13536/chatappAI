import { useEffect } from 'react'
import React from 'react'

export function useScrollPaginator(
  containerRef: React.RefObject<HTMLDivElement>,
  onLoadOlder: () => Promise<void>,
  hasMore: boolean
) {
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const handleScroll = async () => {
      if (el.scrollTop > 80 || !hasMore) return
      const prevH = el.scrollHeight
      await onLoadOlder()
      el.scrollTop = el.scrollHeight - prevH
    }

    el.addEventListener('scroll', handleScroll)
    return () => el.removeEventListener('scroll', handleScroll)
  }, [containerRef, onLoadOlder, hasMore])
}
