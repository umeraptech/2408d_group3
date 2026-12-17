const express = require('express');
const auth = require('../middleware/auth');
const Workout = require('../models/Workout');
const NutritionEntry = require('../models/NutritionEntry');
const ProgressEntry = require('../models/ProgressEntry');
const Notification = require('../models/Notification');
const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const uid = req.user.id;
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [workouts, nutrition, progress, recentWorkouts, recentNutrition, unread] = await Promise.all([
    Workout.find({ user: uid, date: { $gte: since } }),
    NutritionEntry.find({ user: uid, date: { $gte: since } }),
    ProgressEntry.find({ user: uid }).sort({ date: -1 }).limit(10),
    Workout.find({ user: uid }).sort({ date: -1 }).limit(5),
    NutritionEntry.find({ user: uid }).sort({ date: -1 }).limit(5),
    Notification.countDocuments({ user: uid, read: false })
  ]);

  // Workout analytics: total minutes per day
  const workoutByDay = {};
  workouts.forEach((w) => {
    const d = w.date.toISOString().slice(0, 10);
    workoutByDay[d] = (workoutByDay[d] || 0) + (w.duration || 0);
  });

  // Nutrition analytics: calories per day + macro averages
  const nutritionByDay = {};
  let calSum = 0, days = new Set();
  const macroSum = { protein: 0, carbs: 0, fat: 0 };
  nutrition.forEach((n) => {
    const d = n.date.toISOString().slice(0, 10);
    const t = n.totals;
    nutritionByDay[d] = (nutritionByDay[d] || 0) + t.calories;
    calSum += t.calories;
    days.add(d);
    macroSum.protein += t.protein; macroSum.carbs += t.carbs; macroSum.fat += t.fat;
  });
  const n = days.size || 1;

  // Category breakdown
  const categories = {};
  workouts.forEach((w) => { categories[w.category] = (categories[w.category] || 0) + 1; });

  // Top exercises by total volume (weight x reps x sets)
  const exerciseVolume = {};
  workouts.forEach((w) => w.exercises.forEach((e) => {
    const key = e.name.toLowerCase();
    exerciseVolume[key] = (exerciseVolume[key] || 0) + (e.weight || 0) * (e.reps || 0) * (e.sets || 1);
  }));
  const topExercises = Object.entries(exerciseVolume)
    .sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([name, volume]) => ({ name, volume }));

  res.json({
    stats: {
      totalWorkouts: workouts.length,
      totalWorkoutMinutes: workouts.reduce((s, w) => s + (w.duration || 0), 0),
      avgDailyCalories: Math.round(calSum / n),
      avgProtein: +(macroSum.protein / n).toFixed(1),
      avgCarbs: +(macroSum.carbs / n).toFixed(1),
      avgFat: +(macroSum.fat / n).toFixed(1),
      unreadNotifications: unread,
      latestWeight: progress[0]?.weight ?? null
    },
    workoutByDay: Object.entries(workoutByDay).map(([date, minutes]) => ({ date, minutes })),
    nutritionByDay: Object.entries(nutritionByDay).map(([date, calories]) => ({ date, calories })),
    categories: Object.entries(categories).map(([name, count]) => ({ name, count })),
    topExercises,
    progress: progress.map((p) => ({
      date: p.date, weight: p.weight, metrics: p.metrics ? Object.fromEntries(p.metrics) : {}
    })),
    recentWorkouts,
    recentNutrition
  });
});

module.exports = router;
