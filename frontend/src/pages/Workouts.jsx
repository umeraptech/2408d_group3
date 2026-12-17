import { useEffect, useState } from 'react'
import api from '../api'

const empty = { name: '', category: 'strength', tags: '', duration: 0, date: '', notes: '', exercises: [{ name: '', sets: 1, reps: 1, weight: 0, notes: '' }] }

export default function Workouts() {
  const [list, setList] = useState([])
  const [form, setForm] = useState(null)
  const [filters, setFilters] = useState({ search: '', category: '', from: '', to: '' })

  const load = async () => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v))
    const { data } = await api.get('/workouts', { params })
    setList(data)
  }

  useEffect(() => { load() }, [filters])

  const openNew = () => setForm({ ...empty, exercises: [...empty.exercises] })
  const openEdit = (w) => setForm({
    ...w, tags: (w.tags || []).join(', '),
    date: w.date ? w.date.slice(0, 10) : '',
    exercises: w.exercises?.length ? w.exercises : [...empty.exercises]
  })

  const save = async (e) => {
    e.preventDefault()
    const payload = { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) }
    if (form._id) await api.put(`/workouts/${form._id}`, payload)
    else await api.post('/workouts', payload)
    setForm(null)
    load()
  }

  const del = async (id) => {
    if (!confirm('Delete this workout?')) return
    await api.delete(`/workouts/${id}`)
    load()
  }

  const setEx = (i, k, v) => {
    const exercises = [...form.exercises]
    exercises[i] = { ...exercises[i], [k]: v }
    setForm({ ...form, exercises })
  }

  return (
    <div>
      <div className="row">
        <h2>Workouts</h2>
        <button className="btn primary" onClick={openNew}>+ New Workout</button>
      </div>

      <div className="filters">
        <input placeholder="Search name/tag/exercise" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">All categories</option>
          {['strength', 'cardio', 'flexibility', 'sports', 'other'].map(c => <option key={c}>{c}</option>)}
        </select>
        <input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} />
        <input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} />
        <a className="btn ghost" href="/api/workouts/export" onClick={async (e) => {
          e.preventDefault()
          const res = await api.get('/workouts/export', { responseType: 'blob', params: Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) })
          const url = URL.createObjectURL(res.data)
          const a = document.createElement('a'); a.href = url; a.download = 'workouts.csv'; a.click()
        }}>Export CSV</a>
      </div>

      {list.map((w) => (
        <div className="item" key={w._id}>
          <div>
            <strong>{w.name}</strong> <span className="badge">{w.category}</span>
            <div className="muted">{new Date(w.date).toLocaleDateString()} · {w.duration} min · {w.tags?.join(', ')}</div>
            <div className="muted">{w.exercises?.map(e => `${e.name} ${e.sets}x${e.reps}@${e.weight}`).join(' | ')}</div>
          </div>
          <div>
            <button className="btn sm" onClick={() => openEdit(w)}>Edit</button>{' '}
            <button className="btn sm danger" onClick={() => del(w._id)}>Delete</button>
          </div>
        </div>
      ))}
      {list.length === 0 && <p className="muted">No workouts found.</p>}

      {form && (
        <div className="modal-backdrop" onClick={() => setForm(null)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <h3>{form._id ? 'Edit' : 'New'} Workout</h3>
            <div className="form-row">
              <input placeholder="Workout name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {['strength', 'cardio', 'flexibility', 'sports', 'other'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-row">
              <input placeholder="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
              <input type="number" placeholder="Duration (min)" value={form.duration} onChange={(e) => setForm({ ...form, duration: +e.target.value })} />
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <h4>Exercises</h4>
            {form.exercises.map((ex, i) => (
              <div className="form-row" key={i}>
                <input placeholder="Exercise name" value={ex.name} onChange={(e) => setEx(i, 'name', e.target.value)} required />
                <input type="number" placeholder="Sets" value={ex.sets} onChange={(e) => setEx(i, 'sets', +e.target.value)} />
                <input type="number" placeholder="Reps" value={ex.reps} onChange={(e) => setEx(i, 'reps', +e.target.value)} />
                <input type="number" placeholder="Weight" value={ex.weight} onChange={(e) => setEx(i, 'weight', +e.target.value)} />
                <button type="button" className="btn sm danger" onClick={() => setForm({ ...form, exercises: form.exercises.filter((_, j) => j !== i) })}>×</button>
              </div>
            ))}
            <button type="button" className="btn ghost sm" onClick={() => setForm({ ...form, exercises: [...form.exercises, { name: '', sets: 1, reps: 1, weight: 0, notes: '' }] })}>+ Add exercise</button>
            <textarea placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            <div className="row" style={{ marginTop: 12 }}>
              <button type="submit" className="btn primary">Save</button>
              <button type="button" className="btn ghost" onClick={() => setForm(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
