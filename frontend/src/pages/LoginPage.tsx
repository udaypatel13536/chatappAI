import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
  const { login, register } = useAuth()
  const navigate     = useNavigate()
  const [isRegister, setIsRegister] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [email,    setEmail]    = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!username || !password) return
    setLoading(true); setError('')
    try {
      if (isRegister) {
        await register(username, password, email)
      } else {
        await login(username, password)
      }
      navigate('/rooms')
    } catch (err) {
      setError((err as Error).message)
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="w-80 bg-gray-800 rounded-xl p-8">
        <h1 className="text-xl font-bold text-white mb-6">
          {isRegister ? 'Create account' : 'Sign in'}
        </h1>
        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input value={username} onChange={e => setUsername(e.target.value)}
            placeholder="Username"
            className="w-full bg-gray-700 text-white px-4 py-2.5 rounded-lg
              text-sm outline-none focus:ring-2 focus:ring-blue-500" />
          {isRegister && (
            <input value={email} onChange={e => setEmail(e.target.value)}
              type="email" placeholder="Email (optional)"
              className="w-full bg-gray-700 text-white px-4 py-2.5 rounded-lg
                text-sm outline-none focus:ring-2 focus:ring-blue-500" />
          )}
          <input value={password} onChange={e => setPassword(e.target.value)}
            type="password" placeholder="Password"
            className="w-full bg-gray-700 text-white px-4 py-2.5 rounded-lg
              text-sm outline-none focus:ring-2 focus:ring-blue-500" />
          <button type="submit" disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50
              text-white py-2.5 rounded-lg text-sm font-medium transition-colors">
            {loading ? 'Please wait...' : (isRegister ? 'Register' : 'Sign in')}
          </button>
        </form>
        <p className="text-center text-gray-400 text-xs mt-4">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button onClick={() => { setIsRegister(!isRegister); setError('') }}
            className="text-blue-400 hover:text-blue-300">
            {isRegister ? 'Sign in' : 'Register'}
          </button>
        </p>
      </div>
    </div>
  )
}
