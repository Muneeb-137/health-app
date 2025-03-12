require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
const port = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json()); // for parsing JSON request bodies

// PostgreSQL Connection Pool
// const pool = new Pool({
//   user: process.env.DB_USER,
//   host: process.env.DB_HOST,
//   database: process.env.DB_NAME,
//   password: process.env.DB_PASSWORD,
//   port: process.env.DB_PORT,
// });

// Muneeb's db connection
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "se3350",
  password: "SE3350",
  port: 5433,
});

// Test database connection
pool
  .connect()
  .then(() => console.log("Connected to PostgreSQL"))
  .catch((err) => console.error("Database connection error:", err.stack));

// API Route Example: Get All Users
app.get("/users", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM users"); // Change 'users' to your table name
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// PATIENTS
app.get("/patient", async (req, res) => {
  try {
    const result = await pool.query("SELECT patientid, name, dob FROM patient"); // Change 'users' to your table name
    // Ensure dob is sent as YYYY-MM-DD
    const formattedPatients = result.rows.map((patient) => ({
      ...patient,
      dob: patient.dob.toISOString().split("T")[0], // Removes time
    }));
    res.json(formattedPatients);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// New Patient Registration
app.post("/patient", async (req, res) => {
  const { name, dob, id, relative_name, phone, email, address, latitude, longitude } = req.body;

  if (!name || !dob || !id || !phone) {
    return res.status(400).json({ message: "Name, DOB, ID, and phone number are required." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO patient (patientid, name, dob, relative_name, phone, email, address, latitude, longitude) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [id, name, dob, relative_name, phone, email || null, address || null, latitude || null, longitude || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error adding patient:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Add New User (Admin Functionality)
app.post("/users", async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password, role) 
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, email, password, role || "staff"] // Default role as "staff"
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error adding user:", error);
    res.status(500).json({ message: "Server error" });
  }
});


//endpoint to fetch appointments by patient ID

app.get("/appointments/:patientID", async (req, res) => {
  const { patientID } = req.params;
  try {
    // Defines the SQL queries to retrieve appointment details for the given patientID.
    const query = `
      SELECT 
        a.appointmentid AS "appointmentID", 
        TO_CHAR(a.appointmentdatetime, 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS "appointmentDateTime", 
        u.name AS "physicianName",  
        a.healthconcern AS "healthConcern", 
        a.preferredcontactmethod AS "preferredContactMethod"
      FROM appointment a
      JOIN healthcareprofessional h ON a.physicianid = h.userid
      JOIN users u ON h.userid = u.userid  
      WHERE a.patientid = $1
      ORDER BY a.appointmentdatetime DESC;
    `;
    // executes the SQL query with patientID as the parameter
    const result = await pool.query(query, [patientID]);
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching appointments:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Login route
const loginRoute = require("./login");
app.use("/login", loginRoute);

// Start Server
app.listen(port, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${port}`);
});

module.exports = pool; // Export pool for reusability