import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'

// Screens that need identity. Without a user, it sends to the login and
// remembers where the user wanted to go. This only hides the screen:
// the real protection is IsAuthenticated in Django.
function ProtectedRoute({ children, staffOnly = false }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/ingresar" replace state={{ from: location.pathname }} />
  }
  if (staffOnly && !user.is_staff) {
    return <Navigate to="/tienda" replace />
  }
  return children
}

export default ProtectedRoute
