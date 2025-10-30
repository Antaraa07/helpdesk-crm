const express = require("express");
const router = express.Router();   // 🟢 define router first!

// ✅ Test route (keep this here)
router.get("/", (req, res) => {
  res.send("✅ Auth route is working");
});

// Demo users
const demoUsers = [
  { email: "admin@helpdesk.com", password: "admin123", role: "admin" },
  { email: "agent1@helpdesk.com", password: "agent123", role: "agent" },
  { email: "user1@helpdesk.com", password: "user123", role: "user" }
];

// POST /api/auth/login
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  const user = demoUsers.find(
    (u) => u.email === email && u.password === password
  );

  if (user) {
    res.json({ success: true, user });
  } else {
    res.status(401).json({ success: false, message: "Invalid credentials" });
  }
});

module.exports = router;
