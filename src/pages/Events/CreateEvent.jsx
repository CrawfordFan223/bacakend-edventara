import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import TopNav from '../../components/TopNav/TopNav'
import styles from './CreateEvent.module.css'

const CreateEvent = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    date: '',
    startTime: '',
    endTime: '',
    budget: '',
    demographics: [],
    description: '',
    venue: ''
  })
  const [showWarnings, setShowWarnings] = useState(false)
  const [success, setSuccess] = useState(false)

  if (user?.role !== 'Administrator' && user?.role !== 'Coordinator') {
    return (
      <div className={styles.container}>
        <TopNav />
        <div className={styles.content}>
          <p>You do not have permission to create events.</p>
        </div>
      </div>
    )
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleDemographics = (demo) => {
    setFormData(prev => ({
      ...prev,
      demographics: prev.demographics.includes(demo)
        ? prev.demographics.filter(d => d !== demo)
        : [...prev.demographics, demo]
    }))
  }

  const handleAICheck = () => {
    setShowWarnings(true)
  }

  const handleSave = () => {
    // Simulate save
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  const handleCancel = () => {
    navigate('/dashboard')
  }

  const warnings = [
    { type: 'warning', text: 'Science Fair is already scheduled on April 10. Consider spacing events at least 7 days apart.' },
    { type: 'success', text: 'Budget of PHP 15,000 is within the normal range for Academic events (avg: PHP 12,400).' }
  ]

  return (
    <div className={styles.container}>
      <TopNav />
      <div className={styles.content}>
        <h1>Create New Event</h1>
        <form className={styles.form}>
          <div className={styles.section}>
            <h2>Event Details</h2>
            <div className={styles.row}>
              <div className={styles.field}>
                <label>Event Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} />
              </div>
              <div className={styles.field}>
                <label>Event Type</label>
                <select name="type" value={formData.type} onChange={handleChange}>
                  <option value="">Select Type</option>
                  <option value="Academic">Academic</option>
                  <option value="Cultural">Cultural</option>
                  <option value="Sports">Sports</option>
                  <option value="Administrative Assembly">Administrative Assembly</option>
                  <option value="External Event">External Event</option>
                </select>
              </div>
            </div>
            <div className={styles.field}>
              <label>Event Description</label>
              <textarea name="description" value={formData.description} onChange={handleChange} rows="4"></textarea>
            </div>
            <div className={styles.field}>
              <label>Venue</label>
              <input type="text" name="venue" value={formData.venue} onChange={handleChange} />
            </div>
          </div>

          <div className={styles.section}>
            <h2>Schedule</h2>
            <div className={styles.row}>
              <div className={styles.field}>
                <label>Event Date</label>
                <input type="date" name="date" value={formData.date} onChange={handleChange} />
              </div>
              <div className={styles.field}>
                <label>Start Time</label>
                <input type="time" name="startTime" value={formData.startTime} onChange={handleChange} />
              </div>
              <div className={styles.field}>
                <label>End Time</label>
                <input type="time" name="endTime" value={formData.endTime} onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <h2>Audience & Budget</h2>
            <div className={styles.row}>
              <div className={styles.field}>
                <label>Budget (PHP)</label>
                <input type="number" name="budget" value={formData.budget} onChange={handleChange} />
              </div>
              <div className={styles.field}>
                <label>Target Demographic</label>
                <div className={styles.checkboxes}>
                  {['Grade 1–6', 'Grade 7–10', 'Grade 11–12', 'All Students', 'Teachers', 'Parents'].map(demo => (
                    <label key={demo} className={styles.checkbox}>
                      <input
                        type="checkbox"
                        checked={formData.demographics.includes(demo)}
                        onChange={() => handleDemographics(demo)}
                      />
                      {demo}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className={styles.actions}>
            <button type="button" onClick={handleAICheck} className={styles.aiButton}>Check for AI Conflicts</button>
            <button type="button" onClick={handleSave} className={styles.saveButton}>Save Event</button>
            <button type="button" onClick={handleCancel} className={styles.cancelButton}>Cancel</button>
          </div>

          {showWarnings && (
            <div className={styles.warnings}>
              {warnings.map((w, i) => (
                <div key={i} className={`${styles.warning} ${styles[w.type]}`}>
                  {w.text}
                </div>
              ))}
            </div>
          )}

          {success && (
            <div className={styles.success}>
              Event saved successfully!
            </div>
          )}
        </form>
      </div>
    </div>
  )
}

export default CreateEvent