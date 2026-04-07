import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import styles from './TopNav.module.css'

const TopNav = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className={styles.nav}>
      <div className={styles.left}>
        <Link to="/dashboard" className={styles.logo}>Edventara</Link>
      </div>
      <div className={styles.center}>
        <Link to="/dashboard" className={styles.link}>Dashboard</Link>
        <Link to="/calendar" className={styles.link}>Calendar</Link>
        <Link to="/events" className={styles.link}>Events</Link>
      </div>
      <div className={styles.right}>
        <span className={styles.role}>{user?.role}</span>
        <button onClick={handleLogout} className={styles.logout}>Logout</button>
      </div>
    </nav>
  )
}

export default TopNav