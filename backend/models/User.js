const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  profilePicture: { type: String, default: '' },
  units: { type: String, enum: ['metric', 'imperial'], default: 'metric' },
  theme: { type: String, enum: ['light', 'dark'], default: 'light' },
  notifications: {
    workoutReminder: { type: Boolean, default: true },
    goalAlerts: { type: Boolean, default: true },
    weeklyReport: { type: Boolean, default: false }
  }
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.matchPassword = function (password) {
  return bcrypt.compare(password, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
