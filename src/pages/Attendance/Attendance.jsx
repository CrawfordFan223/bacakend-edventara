import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import TopNav from '../../components/TopNav/TopNav'
import styles from './Attendance.module.css'

const events = ['Science Fair', 'Sports Day', 'Cultural Night']

const matched = [
  'Juan dela Cruz',
  'Maria Santos',
  'Anna Reyes'
]

const unmatched = [
  'J. Bautista',
  'Trisha M.'
]

const Attendance = () => {
  const { user } = useAuth()
  const [selectedEvent, setSelectedEvent] = useState('')
  const [file, setFile] = useState(null)
  const [processed, setProcessed] = useState(false)

  if (user?.role !== 'Administrator' && user?.role !== 'Coordinator') {
    return (
      <div className={styles.container}>
        <TopNav />
        <div className={styles.content}>
          <p>You do not have permission to upload attendance.</p>
        </div>
      </div>
    )
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) setFile(droppedFile)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const handleFileChange = (e) => {
    setFile(e.target.files[0])
  }

  const handleProcess = () => {
    setProcessed(true)
  }

  const handleConfirm = () => {
    alert('Attendance saved successfully!')
  }

  return (
    <div className={styles.container}>
      <TopNav />
      <div className={styles.content}>
        <h1>Upload Attendance</h1>
        <div className={styles.section}>
          <label>Select Event:</label>
          <select value={selectedEvent} onChange={(e) => setSelectedEvent(e.target.value)}>
            <option value="">Choose an event</option>
            {events.map(event => (
              <option key={event} value={event}>{event}</option>
            ))}
          </select>
        </div>
        <div
          className={styles.uploadZone}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          <input
            type="file"
            accept=".jpg,.png,.pdf"
            onChange={handleFileChange}
            style={{ display: 'none' }}
            id="fileInput"
          />
          <label htmlFor="fileInput" className={styles.uploadLabel}>
            <div className={styles.icon}>📄</div>
            <p>Upload attendance sheet (JPG, PNG, or PDF)</p>
            <p>Drag and drop or click to select</p>
          </label>
          {file && <p>Selected: {file.name}</p>}
        </div>
        <button
          onClick={handleProcess}
          disabled={!file || !selectedEvent}
          className={styles.processButton}
        >
          Process with OCR
        </button>
        {processed && (
          <div className={styles.results}>
            <h2>OCR Results</h2>
            <div className={styles.matched}>
              <h3>Matched Attendees</h3>
              <ul>
                {matched.map(name => (
                  <li key={name}>✓ {name} - Matched</li>
                ))}
              </ul>
            </div>
            <div className={styles.unmatched}>
              <h3>Unmatched Names</h3>
              <ul>
                {unmatched.map(name => (
                  <li key={name}>⚠ {name} - Not found <button className={styles.searchButton}>Search User</button></li>
                ))}
              </ul>
            </div>
            <button onClick={handleConfirm} className={styles.confirmButton}>
              Confirm and Save Attendance
            </button>
          </div>
        )}
        <p className={styles.note}>
          Only clearly printed documents will be processed. Blurry or damaged files will be rejected.
        </p>
      </div>
    </div>
  )
}

export default Attendance