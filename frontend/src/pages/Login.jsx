import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import { useAuth } from '../auth'

export default function Login() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ username: '', email: '', password: '', name: '' })
  const [err, setErr] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    try {
      const payload = mode === 'login'
        ? { username: form.username, password: form.password }
        : { username: form.username, email: form.email, password: form.password, name: form.name }
      const { data } = await api.post(`/auth/${mode === 'login' ? 'login' : 'register'}`, payload)
      login(data.token, data.user)
      navigate('/')
    } catch (e2) {
      setErr(e2.response?.data?.message || 'Something went wrong')
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h1>FitTrack</h1>
        <p className="muted">Fitness Tracker</p>
        <div className="tabs">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Login</button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Register</button>
        </div>
        {mode === 'register' && <>
          <input placeholder="Full name" value={form.name} onChange={set('name')} required />
          <input placeholder="Email" type="email" value={form.email} onChange={set('email')} required />
        </>}
        <input placeholder="Username / Email" value={form.username} onChange={set('username')} required />
        <input placeholder="Password" type="password" value={form.password} onChange={set('password')} required minLength={6} />
        {err && <div className="error">{err}</div>}
        <button className="btn primary block">{mode === 'login' ? 'Login' : 'Create Account'}</button>
      </form>
    </div>
  )
}
