import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import styles from './Sidebar.module.css'

const Sidebar = () => {
  const { user } = useAuth()

  const getLinks = () => {
    switch (user?.role) {
      case 'Administrator':
        return [
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/events', label: 'Events' },
          { to: '/events/create', label: 'Create Event' },
          { to: '/calendar', label: 'Calendar' },
          { to: '/attendance', label: 'Attendance' },
          { to: '/analytics', label: 'Analytics' },
          { to: '/settings', label: 'Settings' }
        ]
      case 'Coordinator':
        return [
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/events', label: 'Events' },
          { to: '/events/create', label: 'Create Event' },
          { to: '/calendar', label: 'Calendar' },
          { to: '/attendance', label: 'Attendance' }
        ]
      case 'Teacher':
        return [
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/events', label: 'Events' },
          { to: '/calendar', label: 'Calendar' }
        ]
      case 'Parent':
        return [
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/events', label: 'Events' },
          { to: '/calendar', label: 'Calendar' }
        ]
      case 'Student':
        return [
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/events', label: 'Events' },
          { to: '/calendar', label: 'Calendar' }
        ]
      default:
        return []
    }
  }

  return (
    <aside className={styles.sidebar}>
      <ul className={styles.list}>
        {getLinks().map(link => (
          <li key={link.to}>
            <Link to={link.to} className={styles.link}>{link.label}</Link>
          </li>
        ))}
      </ul>
    </aside>
  )
}

export default Sidebar