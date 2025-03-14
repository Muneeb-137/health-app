const express = require("express");
const router = express.Router();
const cors = require("cors");
const { Pool } = require("pg");

// Michelles db connection, change to your own!
const pool = new Pool({
    user: "postgres",
    host: "10.0.0.130",
    database: "SE3350",
    password: "SE3350",
    port: 5432,
});

router.post("/", async (req, res) => {
  const { email, password } = req.body;

  // Check if email and password are provided
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {
    // Query the database to check if the user exists
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1 AND password = $2",
      [email, password]);
    
      if (result.rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const user = result.rows[0];

    if (password !== user.password) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    res.json({ message: "Login successful", 
      user: { 
        id: user.userid, 
        name: user.name, 
        email: user.email,
        role: user.role,
       } });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
