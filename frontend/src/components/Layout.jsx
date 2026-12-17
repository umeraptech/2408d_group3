import { useState, useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import api from '../api'
import { useAuth } from '../auth'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [results, setResults] = useState(null)
  const [notes, setNotes] = useState([])

  useEffect(() => {
    api.get('/notifications').then((r) => setNotes(r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    if (q.length < 2) { setResults(null); return }
    const t = setTimeout(() => {
      api.get('/search', { params: { q } }).then((r) => setResults(r.data)).catch(() => {})
    }, 300)
    return () => clearTimeout(t)
  }, [q])

  const markAll = async () => {
    await api.put('/notifications/read-all')
    setNotes((ns) => ns.map((n) => ({ ...n, read: true })))
  }

  return (
    <div className="layout">
      <header className="topbar">
        <div className="brand">FitTrack</div>
        <nav>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/workouts">Workouts</NavLink>
          <NavLink to="/nutrition">Nutrition</NavLink>
          <NavLink to="/progress">Progress</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
        <div className="search-wrap">
          <input placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} />
          {results && (
            <div className="search-results">
              {results.workouts.length === 0 && results.nutrition.length === 0 && results.progress.length === 0 && <div className="sr-item">No results</div>}
              {results.workouts.map((w) => <div key={w._id} className="sr-item" onClick={() => { navigate('/workouts'); setResults(null); setQ('') }}>Workout: {w.name}</div>)}
              {results.nutrition.map((n) => <div key={n._id} className="sr-item" onClick={() => { navigate('/nutrition'); setResults(null); setQ('') }}>Meal: {n.items.map(i => i.name).join(', ')}</div>)}
              {results.progress.map((p) => <div key={p._id} className="sr-item" onClick={() => { navigate('/progress'); setResults(null); setQ('') }}>Progress entry</div>)}
            </div>
          )}
        </div>
        <div className="user-menu">
          <span>{user?.name}</span>
          <button className="btn ghost" onClick={() => { logout(); navigate('/login') }}>Logout</button>
        </div>
      </header>
      <div className="notif-panel">
        <div className="notif-head"><strong>Notifications</strong><button className="btn ghost sm" onClick={markAll}>Mark all read</button></div>
        <div className="notif-list">
          {notes.length === 0 && <div className="sr-item">No notifications yet</div>}
          {notes.map((n) => <div key={n._id} className={`sr-item ${n.read ? '' : 'unread'}`}>{n.message}</div>)}
        </div>
      </div>
      <main className="content"><Outlet /></main>
    </div>
  )
}
