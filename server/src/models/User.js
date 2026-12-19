const { Schema, model } = require('mongoose');
const { CURRENCIES } = require('../lib/categories');

const userSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  budget: { type: Number, default: null }, // monthly spending goal
  currency: { type: String, enum: CURRENCIES, default: 'GBP' },
  gmail: {
    refreshToken: String, // encrypted, see lib/crypto
    email: String,
    connectedAt: Date,
    lastSyncAt: Date,
  },
});

module.exports = model('User', userSchema);
