import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ChatProvider }  from './context/ChatContext'
import { LoginPage }    from './pages/LoginPage'
import { RoomsPage }    from './pages/RoomsPage'
import { ChatPage }     from './pages/ChatPage'
import type { ReactNode } from 'react'

function PrivateRoute({ children }: { children: ReactNode }) {
  const { token, loading } = useAuth()
  if (loading) return <div className="text-white p-8">Loading...</div>
  return token ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/rooms" element={
            <PrivateRoute><RoomsPage /></PrivateRoute>
          } />

          <Route path="/rooms/:roomId" element={
            <PrivateRoute>
              <ChatProvider>
                <ChatPage />
              </ChatProvider>
            </PrivateRoute>
          } />

          <Route path="*" element={<Navigate to="/rooms" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
