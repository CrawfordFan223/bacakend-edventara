import { useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { useAuth } from '../../context/AuthContext'
import TopNav from '../../components/TopNav/TopNav'
import styles from './Calendar.module.css'

const events = [
  { title: "Science Fair", date: "2026-04-10", color: "#1E3A5F", type: "Academic" },
  { title: "Sports Day", date: "2026-04-15", color: "#F4A900", type: "Sports" },
  { title: "Parent Assembly", date: "2026-04-22", color: "#2ECC71", type: "Parent Engagement" },
  { title: "Cultural Night", date: "2026-04-28", color: "#E74C3C", type: "Cultural" }
]

const legend = [
  { type: "Academic", color: "#1E3A5F" },
  { type: "Sports", color: "#F4A900" },
  { type: "Parent Engagement", color: "#2ECC71" },
  { type: "Cultural", color: "#E74C3C" }
]

const Calendar = () => {
  const { user } = useAuth()
  const [selectedEvent, setSelectedEvent] = useState(null)

  const handleEventClick = (info) => {
    setSelectedEvent(info.event)
  }

  const closeModal = () => {
    setSelectedEvent(null)
  }

  const canCreate = user?.role === 'Administrator' || user?.role === 'Coordinator'

  return (
    <div className={styles.container}>
      <TopNav />
      <div className={styles.content}>
        <div className={styles.header}>
          <h1>Event Calendar</h1>
          {canCreate && (
            <a href="/events/create" className={styles.createButton}>Create Event</a>
          )}
        </div>
        <div className={styles.legend}>
          {legend.map(item => (
            <div key={item.type} className={styles.legendItem}>
              <span className={styles.colorBox} style={{ backgroundColor: item.color }}></span>
              {item.type}
            </div>
          ))}
        </div>
        <div className={styles.calendar}>
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek'
            }}
            events={events}
            eventClick={handleEventClick}
            height="auto"
          />
        </div>
        {selectedEvent && (
          <div className={styles.modal}>
            <div className={styles.modalContent}>
              <h2>{selectedEvent.title}</h2>
              <p><strong>Date:</strong> {selectedEvent.start.toDateString()}</p>
              <p><strong>Type:</strong> {selectedEvent.extendedProps.type}</p>
              <p><strong>Status:</strong> Approved</p>
              <button onClick={closeModal} className={styles.closeButton}>Close</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Calendar