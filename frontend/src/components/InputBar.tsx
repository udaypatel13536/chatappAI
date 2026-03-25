import { useState, type KeyboardEvent } from 'react'

interface Props {
  onSend:   (text: string) => void
  onTyping: () => void
}

export function InputBar({ onSend, onTyping }: Props) {
  const [text, setText] = useState('')

  const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault(); submit()
    }
  }

  const submit = () => {
    const trimmed = text.trim()
    if (!trimmed) return
    onSend(trimmed)
    setText('')
  }

  return (
    <div className="flex items-end gap-2 p-3 bg-gray-800 border-t border-gray-700">
      <textarea
        value={text}
        onChange={e => { setText(e.target.value); onTyping() }}
        onKeyDown={handleKey}
        rows={1}
        placeholder="Write a message..."
        className="flex-1 bg-gray-700 text-white text-sm rounded-full
          px-4 py-2 resize-none outline-none placeholder-gray-500
          focus:ring-1 focus:ring-blue-500"
        style={{ maxHeight: '120px' }}
      />
      <button onClick={submit}
        className="w-9 h-9 rounded-full bg-blue-500 hover:bg-blue-400
          flex items-center justify-center flex-shrink-0 transition-colors">
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
          <path d="M2 21l21-9L2 3v7l15 2-15 2z"/>
        </svg>
      </button>
    </div>
  )
}
