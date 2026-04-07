import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import TopNav from '../../components/TopNav/TopNav'
import Sidebar from '../../components/Sidebar/Sidebar'
import styles from './Dashboard.module.css'

const Dashboard = () => {
  const { user } = useAuth()

  const renderContent = () => {
    switch (user?.role) {
      case 'Administrator':
        return (
          <div>
            <h1>Welcome, {user.name}!</h1>
            <div className={styles.stats}>
              <div className={styles.card}>
                <h3>Total Events</h3>
                <p>25</p>
              </div>
              <div className={styles.card}>
                <h3>Pending Approvals</h3>
                <p>3</p>
              </div>
              <div className={styles.card}>
                <h3>Active Schools</h3>
                <p>5</p>
              </div>
              <div className={styles.card}>
                <h3>Registered Users</h3>
                <p>120</p>
              </div>
            </div>
            <div className={styles.actions}>
              <Link to="/events/create" className={styles.button}>Create Event</Link>
              <Link to="/settings" className={styles.button}>Manage Users</Link>
              <Link to="/settings" className={styles.button}>System Settings</Link>
            </div>
            <div className={styles.feed}>
              <h2>Recent Activity</h2>
              <ul>
                <li>New event created: Spring Festival</li>
                <li>User registered: john.doe@school.edu</li>
                <li>Event approved: Math Competition</li>
                <li>Attendance uploaded for Science Fair</li>
                <li>Settings updated: Notification preferences</li>
              </ul>
            </div>
          </div>
        )
      case 'Coordinator':
        return (
          <div>
            <h1>Welcome, {user.name}!</h1>
            <div className={styles.stats}>
              <div className={styles.card}>
                <h3>My Events</h3>
                <p>8</p>
              </div>
              <div className={styles.card}>
                <h3>Pending AI Review</h3>
                <p>2</p>
              </div>
              <div className={styles.card}>
                <h3>Attendance Uploaded</h3>
                <p>15</p>
              </div>
            </div>
            <div className={styles.actions}>
              <Link to="/events/create" className={styles.button}>Create New Event</Link>
              <Link to="/attendance" className={styles.button}>Upload Attendance</Link>
              <Link to="/calendar" className={styles.button}>View Calendar</Link>
            </div>
            <div className={styles.events}>
              <h2>Upcoming Events</h2>
              <ul>
                <li>Science Fair - April 15, 2026</li>
                <li>Sports Day - April 20, 2026</li>
                <li>Art Exhibition - April 25, 2026</li>
              </ul>
            </div>
          </div>
        )
      case 'Teacher':
        return (
          <div>
            <h1>Welcome, {user.name}!</h1>
            <div className={styles.events}>
              <h2>Events for My Grade</h2>
              <ul>
                <li>Grade 5 Science Fair - April 15, 2026</li>
                <li>Grade 5 Field Trip - April 18, 2026</li>
                <li>Grade 5 Parent-Teacher Meeting - April 22, 2026</li>
              </ul>
            </div>
            <div className={styles.actions}>
              <Link to="/calendar" className={styles.button}>View Calendar</Link>
            </div>
          </div>
        )
      case 'Parent':
        return (
          <div>
            <h1>Welcome, {user.name}!</h1>
            <div className={styles.events}>
              <h2>Upcoming School Events</h2>
              <ul>
                <li>School Assembly - April 10, 2026</li>
                <li>PTA Meeting - April 12, 2026</li>
                <li>Spring Concert - April 28, 2026</li>
              </ul>
            </div>
            <div className={styles.actions}>
              <Link to="/calendar" className={styles.button}>View Calendar</Link>
            </div>
          </div>
        )
      case 'Student':
        return (
          <div>
            <h1>Welcome, {user.name}!</h1>
            <div className={styles.events}>
              <h2>Upcoming Events for My Grade</h2>
              <ul>
                <li>Grade 10 Exam Prep - April 14, 2026</li>
                <li>Grade 10 Career Day - April 16, 2026</li>
                <li>Grade 10 Prom - May 5, 2026</li>
              </ul>
            </div>
            <div className={styles.actions}>
              <Link to="/calendar" className={styles.button}>View Calendar</Link>
            </div>
          </div>
        )
      default:
        return <div>Please log in</div>
    }
  }

  return (
    <div className={styles.container}>
      <TopNav />
      <div className={styles.main}>
        <Sidebar />
        <div className={styles.content}>
          {renderContent()}
        </div>
      </div>
    </div>
  )
}

export default Dashboard