import { useEffect, useState } from 'react'
import api from '../api'
import { useAuth } from '../auth'

export default function Profile() {
  const { user, login } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', profilePicture: '', units: 'metric', theme: 'light', notifications: {} })
  const [pw, setPw] = useState({ password: '', newPassword: '' })
  const [msg, setMsg] = useState('')

  useEffect(() => {
    api.get('/users/me').then((r) => setForm({
      name: r.data.name, email: r.data.email, profilePicture: r.data.profilePicture || '',
      units: r.data.units, theme: r.data.theme, notifications: r.data.notifications || {}
    })).catch(() => {})
  }, [])

  const save = async (e) => {
    e.preventDefault()
    const payload = { ...form }
    if (pw.newPassword) payload.password = pw.newPassword
    const { data } = await api.put('/users/me', payload)
    login(localStorage.getItem('token'), data)
    setMsg('Profile updated')
    setPw({ password: '', newPassword: '' })
  }

  const setNotif = (k) => setForm({ ...form, notifications: { ...form.notifications, [k]: !form.notifications[k] } })

  return (
    <div>
      <h2>Profile & Settings</h2>
      {msg && <div className="success">{msg}</div>}
      <form className="panel" onSubmit={save}>
        <div className="form-row">
          <label>Name <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Email <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
        </div>
        <label>Profile picture URL <input value={form.profilePicture} onChange={(e) => setForm({ ...form, profilePicture: e.target.value })} placeholder="https://..." /></label>
        <div className="form-row">
          <label>Units
            <select value={form.units} onChange={(e) => setForm({ ...form, units: e.target.value })}>
              <option value="metric">Metric</option><option value="imperial">Imperial</option>
            </select>
          </label>
          <label>Theme
            <select value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })}>
              <option value="light">Light</option><option value="dark">Dark</option>
            </select>
          </label>
        </div>
        <h4>Notification preferences</h4>
        {[['workoutReminder', 'Workout reminders'], ['goalAlerts', 'Goal alerts'], ['weeklyReport', 'Weekly report']].map(([k, label]) => (
          <label key={k} className="check"><input type="checkbox" checked={!!form.notifications[k]} onChange={() => setNotif(k)} /> {label}</label>
        ))}
        <h4>Change password</h4>
        <div className="form-row">
          <label>New password <input type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} minLength={6} placeholder="Leave blank to keep" /></label>
        </div>
        <button className="btn primary">Save changes</button>
      </form>
      <p className="muted">Logged in as {user?.username}</p>
    </div>
  )
}
