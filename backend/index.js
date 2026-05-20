const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

/* ================= DATABASE ================= */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

/* ================= USER MODEL ================= */
const UserSchema = new mongoose.Schema({
  email: String,
  password: String
});
const User = mongoose.model("User", UserSchema);

/* ================= LEAD MODEL ================= */
const LeadSchema = new mongoose.Schema(
  {
    name: String,
    phone: String,
    email: String,
    source: String,
    status: { type: String, default: "New" },
    notes: String,
    followUpDate: String
  },
  { timestamps: true }
);

const Lead = mongoose.model("Lead", LeadSchema);

/* ================= DEFAULT ADMIN ================= */
async function createDefaultUser() {
  const existing = await User.findOne({ email: "admin@gmail.com" });
  if (!existing) {
    const hashedPassword = await bcrypt.hash("admin123", 10);
    await User.create({
      email: "admin@gmail.com",
      password: hashedPassword
    });
    console.log("Default Admin Created");
  }
}
createDefaultUser();

/* ================= LOGIN ================= */
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user) return res.status(400).json({ message: "Invalid Email" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ message: "Invalid Password" });

  const token = jwt.sign({ id: user._id }, "secretkey", {
    expiresIn: "1d"
  });

  res.json({
    token,
    user: { email: user.email }
  });
});

/* ================= AUTH ================= */
function auth(req, res, next) {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ message: "No token" });

  try {
    jwt.verify(token, "secretkey");
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
}

/* ================= LEAD ACTION APIs ================= */

/* VIEW ALL LEADS */
app.get("/api/leads", auth, async (req, res) => {
  const leads = await Lead.find().sort({ createdAt: -1 });
  res.json(leads);
});

/* VIEW SINGLE LEAD (VIEW BUTTON) */
app.get("/api/leads/:id", auth, async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  res.json(lead);
});

/* ADD LEAD */
app.post("/api/leads", auth, async (req, res) => {
  const lead = new Lead(req.body);
  await lead.save();
  res.json(lead);
});

/* EDIT LEAD (EDIT BUTTON) */
app.put("/api/leads/:id", auth, async (req, res) => {
  const updated = await Lead.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(updated);
});

/* UPDATE STATUS (UPDATE BUTTON) */
app.patch("/api/leads/:id/status", auth, async (req, res) => {
  const updated = await Lead.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  );
  res.json(updated);
});

/* UPDATE NOTES */
app.patch("/api/leads/:id/notes", auth, async (req, res) => {
  const updated = await Lead.findByIdAndUpdate(
    req.params.id,
    { notes: req.body.notes },
    { new: true }
  );
  res.json(updated);
});

/* FOLLOW-UP DATE */
app.patch("/api/leads/:id/followup", auth, async (req, res) => {
  const updated = await Lead.findByIdAndUpdate(
    req.params.id,
    { followUpDate: req.body.followUpDate },
    { new: true }
  );
  res.json(updated);
});

/* DELETE LEAD (DELETE BUTTON) */
app.delete("/api/leads/:id", auth, async (req, res) => {
  await Lead.findByIdAndDelete(req.params.id);
  res.json({ message: "Lead Deleted" });
});

/* ================= SERVER ================= */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});