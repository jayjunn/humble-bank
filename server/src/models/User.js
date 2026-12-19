const { Schema, model } = require('mongoose');

const userSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  budget: { type: Number, default: null }, // monthly spending goal
});

module.exports = model('User', userSchema);
