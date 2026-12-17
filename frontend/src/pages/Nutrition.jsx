import { useEffect, useState } from 'react'
import api from '../api'

const emptyItem = { name: '', quantity: 1, calories: 0, protein: 0, carbs: 0, fat: 0 }
const empty = { mealType: 'breakfast', date: '', items: [{ ...emptyItem }] }

export default function Nutrition() {
  const [list, setList] = useState([])
  const [form, setForm] = useState(null)
  const [filter, setFilter] = useState({ search: '', mealType: '' })

  const load = async () => {
    const params = Object.fromEntries(Object.entries(filter).filter(([, v]) => v))
    const { data } = await api.get('/nutrition', { params })
    setList(data)
  }
  useEffect(() => { load() }, [filter])

  const openNew = () => setForm({ ...empty, items: [{ ...emptyItem }] })
  const openEdit = (n) => setForm({ ...n, date: n.date ? n.date.slice(0, 10) : '', items: n.items?.length ? n.items : [{ ...emptyItem }] })

  const save = async (e) => {
    e.preventDefault()
    if (form._id) await api.put(`/nutrition/${form._id}`, form)
    else await api.post('/nutrition', form)
    setForm(null); load()
  }

  const del = async (id) => {
    if (!confirm('Delete this entry?')) return
    await api.delete(`/nutrition/${id}`); load()
  }

  const setItem = (i, k, v) => {
    const items = [...form.items]
    items[i] = { ...items[i], [k]: k === 'name' || k === 'quantity' ? (k === 'name' ? v : +v) : +v }
    setForm({ ...form, items })
  }

  return (
    <div>
      <div className="row">
        <h2>Nutrition</h2>
        <button className="btn primary" onClick={openNew}>+ Log Meal</button>
      </div>

      <div className="filters">
        <input placeholder="Search food" value={filter.search} onChange={(e) => setFilter({ ...filter, search: e.target.value })} />
        <select value={filter.mealType} onChange={(e) => setFilter({ ...filter, mealType: e.target.value })}>
          <option value="">All meals</option>
          {['breakfast', 'lunch', 'dinner', 'snacks'].map(m => <option key={m}>{m}</option>)}
        </select>
        <button className="btn ghost" onClick={async () => {
          const res = await api.get('/nutrition/export', { responseType: 'blob', params: Object.fromEntries(Object.entries(filter).filter(([, v]) => v)) })
          const url = URL.createObjectURL(res.data)
          const a = document.createElement('a'); a.href = url; a.download = 'nutrition.csv'; a.click()
        }}>Export CSV</button>
      </div>

      {list.map((n) => (
        <div className="item" key={n._id}>
          <div>
            <strong className="badge">{n.mealType}</strong>{' '}
            <span className="muted">{new Date(n.date).toLocaleDateString()}</span>
            <div>{n.items.map(i => `${i.name} (${i.quantity})`).join(', ')}</div>
            <div className="muted">{n.calories} kcal · P {n.protein}g · C {n.carbs}g · F {n.fat}g</div>
          </div>
          <div>
            <button className="btn sm" onClick={() => openEdit(n)}>Edit</button>{' '}
            <button className="btn sm danger" onClick={() => del(n._id)}>Delete</button>
          </div>
        </div>
      ))}
      {list.length === 0 && <p className="muted">No nutrition entries found.</p>}

      {form && (
        <div className="modal-backdrop" onClick={() => setForm(null)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <h3>Log Meal</h3>
            <div className="form-row">
              <select value={form.mealType} onChange={(e) => setForm({ ...form, mealType: e.target.value })}>
                {['breakfast', 'lunch', 'dinner', 'snacks'].map(m => <option key={m}>{m}</option>)}
              </select>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <h4>Food items</h4>
            {form.items.map((it, i) => (
              <div className="form-row wrap" key={i}>
                <input placeholder="Food name" value={it.name} onChange={(e) => setItem(i, 'name', e.target.value)} required style={{ flex: 2 }} />
                <input type="number" placeholder="Qty" value={it.quantity} onChange={(e) => setItem(i, 'quantity', e.target.value)} />
                <input type="number" placeholder="kcal" value={it.calories} onChange={(e) => setItem(i, 'calories', e.target.value)} />
                <input type="number" placeholder="Protein" value={it.protein} onChange={(e) => setItem(i, 'protein', e.target.value)} />
                <input type="number" placeholder="Carbs" value={it.carbs} onChange={(e) => setItem(i, 'carbs', e.target.value)} />
                <input type="number" placeholder="Fat" value={it.fat} onChange={(e) => setItem(i, 'fat', e.target.value)} />
                <button type="button" className="btn sm danger" onClick={() => setForm({ ...form, items: form.items.filter((_, j) => j !== i) })}>×</button>
              </div>
            ))}
            <button type="button" className="btn ghost sm" onClick={() => setForm({ ...form, items: [...form.items, { ...emptyItem }] })}>+ Add food</button>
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
