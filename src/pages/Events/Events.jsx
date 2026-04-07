import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import TopNav from '../../components/TopNav/TopNav'
import Sidebar from '../../components/Sidebar/Sidebar'
import styles from './Events.module.css'

const allEvents = [
  {
    title: 'Science Fair',
    date: 'April 10, 2026',
    type: 'Academic',
    color: '#1E3A5F',
    status: 'Approved',
    attendees: 145,
    description: 'Student-led projects showcasing STEM research and experiments.'
  },
  {
    title: 'Sports Day',
    date: 'April 15, 2026',
    type: 'Sports',
    color: '#F4A900',
    status: 'Scheduled',
    attendees: 220,
    description: 'A full day of athletics, team competitions, and fun activities.'
  },
  {
    title: 'Parent Assembly',
    date: 'April 22, 2026',
    type: 'Parent Engagement',
    color: '#2ECC71',
    status: 'Pending',
    attendees: 80,
    description: 'An interactive session for parents to connect with faculty and leadership.'
  },
  {
    title: 'Cultural Night',
    date: 'April 28, 2026',
    type: 'Cultural',
    color: '#E74C3C',
    status: 'Approved',
    attendees: 170,
    description: 'An evening celebrating diverse cultures through music and performance.'
  }
]

const statusFilters = ['All', 'Approved', 'Scheduled', 'Pending']

const Events = () => {
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  const filteredEvents = useMemo(() => {
    return allEvents.filter((event) => {
      const matchesQuery = event.title.toLowerCase().includes(query.toLowerCase())
      const matchesType = typeFilter === 'All' || event.type === typeFilter
      const matchesStatus = statusFilter === 'All' || event.status === statusFilter
      return matchesQuery && matchesType && matchesStatus
    })
  }, [query, typeFilter, statusFilter])

  const canCreate = user?.role === 'Administrator' || user?.role === 'Coordinator'

  return (
    <div className={styles.page}>
      <TopNav />
      <div className={styles.body}>
        <Sidebar />
        <main className={styles.main}>
          <div className={styles.header}>
            <div>
              <p className={styles.breadcrumb}>Events</p>
              <h1>Event Management</h1>
              <p className={styles.subtext}>Browse upcoming school events, filter by type, and manage your schedule.</p>
            </div>
            {canCreate && (
              <Link to="/events/create" className={styles.createButton}>Create New Event</Link>
            )}
          </div>

          <div className={styles.filters}>
            <input
              className={styles.search}
              type="search"
              placeholder="Search events"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option>All</option>
              <option>Academic</option>
              <option>Sports</option>
              <option>Parent Engagement</option>
              <option>Cultural</option>
            </select>
            <div className={styles.statusTabs}>
              {statusFilters.map((status) => (
                <button
                  key={status}
                  className={`${styles.tab} ${statusFilter === status ? styles.activeTab : ''}`}
                  onClick={() => setStatusFilter(status)}
                  type="button"
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.grid}>
            {filteredEvents.map((event) => (
              <article key={event.title} className={styles.card}>
                <div className={styles.cardHeader}>
                  <span className={styles.badge} style={{ backgroundColor: event.color }}>
                    {event.type}
                  </span>
                  <span className={styles.status}>{event.status}</span>
                </div>
                <h2>{event.title}</h2>
                <p className={styles.eventDate}>{event.date}</p>
                <p className={styles.description}>{event.description}</p>
                <div className={styles.cardFooter}>
                  <span>{event.attendees} attendees</span>
                  <button className={styles.details}>View Details</button>
                </div>
              </article>
            ))}
            {filteredEvents.length === 0 && (
              <div className={styles.emptyState}>
                No events match your search. Try another filter or keyword.
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default Events