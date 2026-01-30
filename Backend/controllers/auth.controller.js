const User = require("../models/User");
const Otp = require("../models/Otp");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mailer = require("../config/mail");

exports.signup = async (req, res) => {
  const { name, email, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  await User.create({ name, email, password: hash });
  res.json({ message: "Signup successful" });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ msg: "User not found" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ msg: "Invalid password" });

  const token = jwt.sign({ id: user._id }, "SECRET");
  res.json({ token });
};

exports.forgotPassword = async (req, res) => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  await Otp.create({
    email: req.body.email,
    otp,
    expiresAt: new Date(Date.now() + 5 * 60000),
  });

  await mailer.sendMail({
    to: req.body.email,
    subject: "Verification Code",
    text: `Your OTP is ${otp}`,
  });

  res.json({ message: "OTP sent" });
};
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp, password } = req.body;

    const record = await Otp.findOne({ email, otp });

    if (!record) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (record.expiresAt < new Date()) {
      return res.status(400).json({ message: "OTP expired" });
    }

    const hashed = await bcrypt.hash(password, 10);
    await User.findOneAndUpdate(
      { email },
      { password: hashed }
    );

    await Otp.deleteMany({ email });

    res.json({ message: "Password reset successful" });
  } catch (err) {
    res.status(500).json({ message: "Reset failed" });
  }
};
