import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import TopNav from '../../components/TopNav/TopNav'
import styles from './Settings.module.css'

const inviteCodes = [
  { code: 'EDV-ADM-001', role: 'Administrator', uses: 2, expires: 'May 1, 2026', status: 'Active' },
  { code: 'EDV-TCH-002', role: 'Teacher', uses: 10, expires: 'Jun 1, 2026', status: 'Active' },
  { code: 'EDV-PAR-003', role: 'Parent', uses: 50, expires: 'Jun 1, 2026', status: 'Active' }
]

const Settings = () => {
  const { user } = useAuth()
  const [success, setSuccess] = useState(false)
  const [settings, setSettings] = useState({
    schoolName: 'Excel International School',
    curriculum: 'IB',
    country: 'United Arab Emirates',
    spacing: 7,
    budgetThreshold: 30,
    sensitivity: 'Medium',
    notifyConflict: true,
    notifyApproval: true
  })

  if (user?.role !== 'Administrator') {
    return (
      <div className={styles.container}>
        <TopNav />
        <div className={styles.content}>
          <p>You do not have permission to access settings.</p>
        </div>
      </div>
    )
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSave = () => {
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  return (
    <div className={styles.container}>
      <TopNav />
      <div className={styles.content}>
        <h1>System Settings</h1>

        <div className={styles.section}>
          <h2>School Configuration</h2>
          <div className={styles.row}>
            <div className={styles.field}>
              <label>School Name</label>
              <input
                type="text"
                name="schoolName"
                value={settings.schoolName}
                onChange={handleChange}
              />
            </div>
            <div className={styles.field}>
              <label>Curriculum Type</label>
              <select name="curriculum" value={settings.curriculum} onChange={handleChange}>
                <option value="British">British</option>
                <option value="IB">IB</option>
                <option value="DepEd">DepEd</option>
                <option value="American">American</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className={styles.field}>
              <label>Country</label>
              <input
                type="text"
                name="country"
                value={settings.country}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <h2>AI Conflict Detection Settings</h2>
          <div className={styles.row}>
            <div className={styles.field}>
              <label>Minimum Event Spacing (days)</label>
              <input
                type="number"
                name="spacing"
                value={settings.spacing}
                onChange={handleChange}
              />
            </div>
            <div className={styles.field}>
              <label>Budget Warning Threshold (%)</label>
              <input
                type="number"
                name="budgetThreshold"
                value={settings.budgetThreshold}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className={styles.field}>
            <label>AI Sensitivity Level</label>
            <div className={styles.radioGroup}>
              {['Low', 'Medium', 'High'].map(level => (
                <label key={level} className={styles.radio}>
                  <input
                    type="radio"
                    name="sensitivity"
                    value={level}
                    checked={settings.sensitivity === level}
                    onChange={handleChange}
                  />
                  {level}
                </label>
              ))}
            </div>
          </div>
          <div className={styles.toggles}>
            <div className={styles.toggle}>
              <label>Notify on Conflict Detected</label>
              <input
                type="checkbox"
                name="notifyConflict"
                checked={settings.notifyConflict}
                onChange={handleChange}
              />
            </div>
            <div className={styles.toggle}>
              <label>Notify on Event Approval</label>
              <input
                type="checkbox"
                name="notifyApproval"
                checked={settings.notifyApproval}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <h2>Invite Code Management</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Code</th>
                <th>Role</th>
                <th>Uses Left</th>
                <th>Expires</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {inviteCodes.map(code => (
                <tr key={code.code}>
                  <td>{code.code}</td>
                  <td>{code.role}</td>
                  <td>{code.uses}</td>
                  <td>{code.expires}</td>
                  <td className={code.status === 'Active' ? styles.active : styles.inactive}>
                    {code.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className={styles.generateButton}>Generate New Code</button>
        </div>

        <div className={styles.actions}>
          <button onClick={handleSave} className={styles.saveButton}>Save Settings</button>
        </div>

        {success && (
          <div className={styles.success}>
            Settings saved successfully!
          </div>
        )}
      </div>
    </div>
  )
}

export default Settings