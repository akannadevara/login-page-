require("dotenv").config();
const express = require("express");
const cors = require("cors");
const passport = require("passport");
const connectDB = require("./config/db");

// Load passport config
require("./config/passport");

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// Initialize passport
app.use(passport.initialize());

// 🔴 ADD THIS LINE (VERY IMPORTANT)
// Email/Password signup & login
app.use("/api/auth", require("./routes/auth.routes"));

// Google OAuth routes
app.use("/auth", require("./routes/google.routes"));

app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
