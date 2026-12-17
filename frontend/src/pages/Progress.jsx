import { useEffect, useState } from 'react'
import api from '../api'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'

const empty = { date: '', weight: '', measurements: { chest: '', waist: '', hips: '', arms: '', thighs: '' }, metrics: {}, notes: '' }

export default function Progress() {
  const [list, setList] = useState([])
  const [form, setForm] = useState(null)
  const [metricKey, setMetricKey] = useState('')
  const [metricVal, setMetricVal] = useState('')
  const [chartKey, setChartKey] = useState('weight')

  const load = async () => setList((await api.get('/progress')).data)
  useEffect(() => { load() }, [])

  const openNew = () => setForm({ ...empty, measurements: { ...empty.measurements }, metrics: {} })
  const openEdit = (p) => setForm({ ...p, metrics: p.metrics ? Object.fromEntries(p.metrics) : {} })

  const save = async (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      weight: form.weight === '' ? undefined : +form.weight,
      measurements: Object.fromEntries(Object.entries(form.measurements).filter(([, v]) => v !== '').map(([k, v]) => [k, +v])),
      metrics: Object.fromEntries(Object.entries(form.metrics).filter(([, v]) => v !== '').map(([k, v]) => [k, +v]))
    }
    if (form._id) await api.put(`/progress/${form._id}`, payload)
    else await api.post('/progress', payload)
    setForm(null); load()
  }

  const del = async (id) => {
    if (!confirm('Delete this entry?')) return
    await api.delete(`/progress/${id}`); load()
  }

  const addMetric = () => {
    if (!metricKey || metricVal === '') return
    setForm({ ...form, metrics: { ...form.metrics, [metricKey]: +metricVal } })
    setMetricKey(''); setMetricVal('')
  }

  // chart data for selected key
  const chartData = list.map((p) => ({
    date: new Date(p.date).toLocaleDateString(),
    value: chartKey === 'weight' ? p.weight : (p.metrics ? Object.fromEntries(p.metrics)[chartKey] : undefined)
  })).filter((d) => d.value != null)

  const metricNames = [...new Set(list.flatMap((p) => Object.keys(p.metrics ? Object.fromEntries(p.metrics) : {})))]

  return (
    <div>
      <div className="row">
        <h2>Progress</h2>
        <button className="btn primary" onClick={openNew}>+ Log Progress</button>
      </div>

      <div className="panel">
        <div className="row">
          <h3>Progress chart</h3>
          <select value={chartKey} onChange={(e) => setChartKey(e.target.value)}>
            <option value="weight">Weight</option>
            {metricNames.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis />
            <Tooltip /><Legend />
            <Line type="monotone" dataKey="value" stroke="#2980b9" strokeWidth={2} name={chartKey} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {list.map((p) => (
        <div className="item" key={p._id}>
          <div>
            <strong>{new Date(p.date).toLocaleDateString()}</strong>
            {p.weight && <span className="badge">{p.weight} kg</span>}
            <div className="muted">
              {p.measurements && Object.entries(p.measurements).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(' · ')}
            </div>
            <div className="muted">
              {p.metrics && Object.entries(Object.fromEntries(p.metrics)).map(([k, v]) => `${k}: ${v}`).join(' · ')}
              {p.notes && ` — ${p.notes}`}
            </div>
          </div>
          <div>
            <button className="btn sm" onClick={() => openEdit(p)}>Edit</button>{' '}
            <button className="btn sm danger" onClick={() => del(p._id)}>Delete</button>
          </div>
        </div>
      ))}
      {list.length === 0 && <p className="muted">No progress entries yet.</p>}

      {form && (
        <div className="modal-backdrop" onClick={() => setForm(null)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <h3>Log Progress</h3>
            <div className="form-row">
              <label>Date <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
              <label>Weight (kg) <input type="number" step="0.1" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} /></label>
            </div>
            <h4>Body measurements</h4>
            <div className="form-row wrap">
              {['chest', 'waist', 'hips', 'arms', 'thighs'].map((m) => (
                <label key={m}>{m} <input type="number" step="0.1" value={form.measurements[m]} onChange={(e) => setForm({ ...form, measurements: { ...form.measurements, [m]: e.target.value } })} /></label>
              ))}
            </div>
            <h4>Performance metrics</h4>
            {Object.entries(form.metrics).map(([k, v]) => (
              <div className="form-row" key={k}>
                <span className="badge">{k}: {v}</span>
                <button type="button" className="btn sm danger" onClick={() => { const m = { ...form.metrics }; delete m[k]; setForm({ ...form, metrics: m }) }}>×</button>
              </div>
            ))}
            <div className="form-row">
              <input placeholder="Metric name (e.g. bench press)" value={metricKey} onChange={(e) => setMetricKey(e.target.value)} />
              <input type="number" placeholder="Value" value={metricVal} onChange={(e) => setMetricVal(e.target.value)} />
              <button type="button" className="btn sm" onClick={addMetric}>Add</button>
            </div>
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
