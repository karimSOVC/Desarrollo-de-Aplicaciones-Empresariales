import { createContext } from 'react'

// Who is logged in: { user, login, logout }. The tokens stay in apiClient.
export const AuthContext = createContext(null)
