import { useAuth } from '../../context/AuthContext'
import TopNav from '../../components/TopNav/TopNav'
import styles from './Analytics.module.css'

const participation = [
  { type: 'Academic', attendees: 145 },
  { type: 'Cultural', attendees: 89 },
  { type: 'Sports', attendees: 72 },
  { type: 'Parent Engagement', attendees: 42 }
]

const conflicts = [
  { event: 'Science Fair', date: 'Apr 10', type: 'Schedule Overlap', status: 'Resolved' },
  { event: 'Sports Day', date: 'Apr 15', type: 'Budget Anomaly', status: 'Pending' },
  { event: 'Cultural Night', date: 'Apr 28', type: 'Spacing Warning', status: 'Resolved' }
]

const trends = [
  { month: 'February', attendees: 98 },
  { month: 'March', attendees: 127 },
  { month: 'April (ongoing)', attendees: 123 }
]

const Analytics = () => {
  const { user } = useAuth()

  if (user?.role !== 'Administrator' && user?.role !== 'Coordinator') {
    return (
      <div className={styles.container}>
        <TopNav />
        <div className={styles.content}>
          <p>You do not have permission to view analytics.</p>
        </div>
      </div>
    )
  }

  const maxAttendees = Math.max(...participation.map(p => p.attendees))

  return (
    <div className={styles.container}>
      <TopNav />
      <div className={styles.content}>
        <h1>Analytics Dashboard</h1>

        <div className={styles.cards}>
          <div className={styles.card}>
            <h3>Total Events This Term</h3>
            <p>12</p>
          </div>
          <div className={styles.card}>
            <h3>Total Attendance Records</h3>
            <p>348</p>
          </div>
          <div className={styles.card}>
            <h3>Average Budget Per Event</h3>
            <p>PHP 13,200</p>
          </div>
          <div className={styles.card}>
            <h3>Conflicts Detected by AI</h3>
            <p>5</p>
          </div>
        </div>

        <div className={styles.chart}>
          <h2>Participation by Event Type</h2>
          {participation.map(item => (
            <div key={item.type} className={styles.barContainer}>
              <span className={styles.barLabel}>{item.type}: {item.attendees}</span>
              <div className={styles.bar} style={{ width: `${(item.attendees / maxAttendees) * 100}%` }}></div>
            </div>
          ))}
        </div>

        <div className={styles.tableSection}>
          <h2>Recent AI Conflict Log</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Event Name</th>
                <th>Date</th>
                <th>Conflict Type</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {conflicts.map((conflict, i) => (
                <tr key={i}>
                  <td>{conflict.event}</td>
                  <td>{conflict.date}</td>
                  <td>{conflict.type}</td>
                  <td className={conflict.status === 'Resolved' ? styles.resolved : styles.pending}>
                    {conflict.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={styles.trend}>
          <h2>Attendance Trend</h2>
          {trends.map(item => (
            <div key={item.month} className={styles.trendItem}>
              <span>{item.month}:</span>
              <span>{item.attendees} attendees</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Analytics