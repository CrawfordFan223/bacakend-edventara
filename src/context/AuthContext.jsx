import { createContext, useContext, useState } from 'react'

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)

  const login = (email, password) => {
    // Simulate login based on email
    let role = 'Student' // default
    if (email.includes('admin')) role = 'Administrator'
    else if (email.includes('coordinator')) role = 'Coordinator'
    else if (email.includes('teacher')) role = 'Teacher'
    else if (email.includes('parent')) role = 'Parent'
    // else Student

    const name = email.split('@')[0] // simple name
    setUser({ name, role })
  }

  const logout = () => {
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}