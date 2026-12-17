import { useEffect, useState } from 'react'
import api from '../api'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend
} from 'recharts'

const COLORS = ['#16a085', '#2980b9', '#e67e22', '#8e44ad', '#c0392b']

export default function Dashboard() {
  const [data, setData] = useState(null)

  useEffect(() => {
    api.get('/dashboard').then((r) => setData(r.data)).catch(() => {})
  }, [])

  if (!data) return <div className="loading">Loading dashboard...</div>
  const { stats, workoutByDay, nutritionByDay, categories, topExercises, progress, recentWorkouts, recentNutrition } = data

  return (
    <div>
      <h2>Dashboard</h2>
      <div className="cards">
        <div className="card"><div className="stat">{stats.totalWorkouts}</div><div className="label">Workouts (30d)</div></div>
        <div className="card"><div className="stat">{stats.totalWorkoutMinutes}m</div><div className="label">Workout time</div></div>
        <div className="card"><div className="stat">{stats.avgDailyCalories}</div><div className="label">Avg daily kcal</div></div>
        <div className="card"><div className="stat">{stats.avgProtein}g</div><div className="label">Avg protein/day</div></div>
        <div className="card"><div className="stat">{stats.latestWeight ?? '—'}</div><div className="label">Latest weight</div></div>
        <div className="card"><div className="stat">{stats.unreadNotifications}</div><div className="label">Unread alerts</div></div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <h3>Workout minutes per day</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={workoutByDay}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="minutes" fill="#16a085" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="panel">
          <h3>Calories per day</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={nutritionByDay}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="calories" stroke="#e67e22" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <h3>Workout categories</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={categories} dataKey="count" nameKey="name" outerRadius={80} label>
                {categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="panel">
          <h3>Top exercises by volume</h3>
          {topExercises.length === 0 && <p className="muted">Log workouts to see exercise stats.</p>}
          <ul className="list">
            {topExercises.map((e) => <li key={e.name}><strong>{e.name}</strong> — {e.volume.toLocaleString()} kg-reps</li>)}
          </ul>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <h3>Recent workouts</h3>
          <ul className="list">
            {recentWorkouts.map((w) => <li key={w._id}>{w.name} <span className="muted">({w.category}, {new Date(w.date).toLocaleDateString()})</span></li>)}
            {recentWorkouts.length === 0 && <li className="muted">No workouts yet</li>}
          </ul>
        </div>
        <div className="panel">
          <h3>Recent meals</h3>
          <ul className="list">
            {recentNutrition.map((n) => <li key={n._id}>{n.mealType}: {n.items.map(i => i.name).join(', ')} <span className="muted">({n.calories} kcal)</span></li>)}
            {recentNutrition.length === 0 && <li className="muted">No meals logged</li>}
          </ul>
        </div>
      </div>
    </div>
  )
}
