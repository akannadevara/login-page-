const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  googleId: String,

  // 🔴 ADD THESE TWO LINES
  resetOtp: Number,
  resetOtpExpiry: Number,
});

module.exports = mongoose.model("User", userSchema);
