import { useContext } from 'react'
import { AuthContext } from '../context/authContext.js'

// Any component reads who is logged in with useAuth().
export function useAuth() {
  return useContext(AuthContext)
}
