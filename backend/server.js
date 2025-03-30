require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
const request = require("request");

const app = express();
const port = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json()); // for parsing JSON request bodies

app.use("/metabase", (req, res) => {
  const url = `http://localhost:3000${req.url}`;
  req.pipe(request(url)).pipe(res);
});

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
  database: "SE3350",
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

// Add New User (Admin use)
app.post("/users", async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: "All fields are required." });
  }

  try {
    const result = await pool.query(
      "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *",
      [name, email, password, role]
    );

    res.status(201).json({ message: "User created successfully", user: result.rows[0] });
  } catch (error) {
    console.error("Error adding user:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Fetch ALL appointments across all patients
app.get("/appointments/all", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        a.appointmentid AS appointmentid,
        TO_CHAR(a.appointmentdatetime, 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS appointmentdatetime,
        a.healthconcern AS healthconcern,
        a.physicianid AS physicianid,
        a.preferredcontactmethod AS preferredcontactmethod,
        p.name AS patient_name
      FROM appointment a
      JOIN patient p ON a.patientid = p.id
      ORDER BY a.appointmentdatetime DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error(" Error in /appointments/all:", error);
    res.status(500).json({ error: "Internal Server Error" });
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

// Add New Appointment
app.post("/appointments", async (req, res) => {
  const { patientID, physicianID, appointmentDateTime, healthConcern, preferredContactMethod } = req.body;

  if (!patientID || !physicianID || !appointmentDateTime || !healthConcern || !preferredContactMethod) {
    return res.status(400).json({ message: "All fields are required." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO appointment (patientID, physicianID, appointmentDateTime, healthConcern, preferredContactMethod)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [patientID, physicianID, appointmentDateTime, healthConcern, preferredContactMethod]
    );

    res.status(201).json({ message: "Appointment created successfully", appointment: result.rows[0] });
  } catch (error) {
    console.error("Error creating appointment:", error);
    res.status(500).json({ message: "Server error" });
  }
});



// Appointment questionnaire 
app.get("/questionnaire/questions", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT q.*, json_agg(json_build_object('optionID', o.optionID, 'optionText', o.optionText)) AS options
      FROM QuestionnaireQuestions q
      LEFT JOIN QuestionnaireOptions o ON q.questionID = o.questionID
      GROUP BY q.questionID
    `);
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching questions:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Admin to delete a question
app.delete("/questionnaire/questions/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query(`DELETE FROM QuestionnaireQuestions WHERE questionID = $1`, [id]);
    res.json({ message: "Question deleted successfully" });
  } catch (error) {
    console.error("Error deleting question:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Add a secondary question under a primary
app.post("/questionnaire/questions/:parentID/secondary", async (req, res) => {
  const { parentID } = req.params;
  const { questionText, requiresFollowUp, options } = req.body;

  try {
    const secondaryQuestion = await pool.query(
      `INSERT INTO QuestionnaireQuestions (category, questionText, requiresFollowUp, parentQuestionID)
       VALUES ('', $1, $2, $3) RETURNING *`,
      [questionText, requiresFollowUp, parentID]
    );

    const questionID = secondaryQuestion.rows[0].questionid;

    const insertedOptions = await Promise.all(
      options.map(option =>
        pool.query(
          `INSERT INTO QuestionnaireOptions (questionID, optionText) VALUES ($1, $2) RETURNING *`,
          [questionID, option]
        )
      )
    );

    res.status(201).json({ secondaryQuestion: secondaryQuestion.rows[0], options: insertedOptions.map(o => o.rows[0]) });
  } catch (error) {
    console.error("Error adding secondary question:", error);
    res.status(500).json({ message: "Server error" });
  }
});


// Update answer on Appointment Questionnaire
app.post("/appointments/:id/answers", async (req, res) => {
  const { id } = req.params;
  const { answers } = req.body;

  try {
    const upserts = answers.map((a) =>
      pool.query(
        `
        INSERT INTO AppointmentAnswers (appointmentID, questionID, selectedOption)
        VALUES ($1, $2, $3)
        ON CONFLICT (appointmentID, questionID)
        DO UPDATE SET selectedOption = EXCLUDED.selectedOption;
        `,
        [id, a.questionID, a.selectedOption]
      )
    );

    await Promise.all(upserts);
    res.json({ message: "Answers saved." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Fetch saved answers
app.get("/appointments/:id/answers", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(`
      SELECT questionID, selectedOption
      FROM AppointmentAnswers
      WHERE appointmentID = $1
    `, [id]);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/questionnaire/questions", async (req, res) => {
  const { category, questionText, requiresFollowUp, options } = req.body;

  if (!category || !questionText || !options || options.length === 0) {
    return res.status(400).json({ message: "Missing required fields." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO QuestionnaireQuestions (category, questionText, requiresFollowUp, parentQuestionID)
       VALUES ($1, $2, $3, NULL) RETURNING questionID`,
      [category, questionText, requiresFollowUp]
    );

    const questionID = result.rows[0].questionid;

    // Insert options
    await Promise.all(
      options.map(opt =>
        pool.query(
          `INSERT INTO QuestionnaireOptions (questionID, optionText) VALUES ($1, $2)`,
          [questionID, opt]
        )
      )
    );

    res.status(201).json({ message: "Question created successfully", questionID });
  } catch (error) {
    console.error("Error creating question:", error);
    res.status(500).json({ message: "Server error" });
  }
});
 
app.put("/questionnaire/questions/:id", async (req, res) => {
  const { id } = req.params;
  const { questionText, requiresFollowUp, options } = req.body;

  if (!questionText || !options || options.length === 0) {
    return res.status(400).json({ message: "Missing required fields." });
  }

  try {
    await pool.query(
      `UPDATE QuestionnaireQuestions
       SET questionText = $1, requiresFollowUp = $2
       WHERE questionID = $3`,
      [questionText, requiresFollowUp, id]
    );

    // Delete old options first
    await pool.query(`DELETE FROM QuestionnaireOptions WHERE questionID = $1`, [id]);

    // Insert new options
    await Promise.all(
      options.map(opt =>
        pool.query(
          `INSERT INTO QuestionnaireOptions (questionID, optionText) VALUES ($1, $2)`,
          [id, opt]
        )
      )
    );

    res.json({ message: "Question updated successfully" });
  } catch (error) {
    console.error("Error updating question:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/questionnaire/questions/:id", async (req, res) => {
  const { id } = req.params;

  try {
    // 1. Delete options for secondary questions
    await pool.query(`
      DELETE FROM QuestionnaireOptions
      WHERE questionID IN (
        SELECT questionID FROM QuestionnaireQuestions WHERE parentQuestionID = $1
      )
    `, [id]);

    // 2. Delete the secondary questions themselves
    await pool.query(`DELETE FROM QuestionnaireQuestions WHERE parentQuestionID = $1`, [id]);

    // 3. Delete options for the main question
    await pool.query(`DELETE FROM QuestionnaireOptions WHERE questionID = $1`, [id]);

    // 4. Delete the main question
    await pool.query(`DELETE FROM QuestionnaireQuestions WHERE questionID = $1`, [id]);

    res.json({ message: "Question and related data deleted successfully" });
  } catch (error) {
    console.error("Error deleting question:", error);
    res.status(500).json({ message: "Server error" });
  }
});



// Login route
const loginRoute = require("./login");
app.use("/login", loginRoute);

app.post("/change-password", async (req, res) => {
  const { email, currentPassword, newPassword } = req.body;

  if (!email || !currentPassword || !newPassword) {
    return res.status(400).json({ message: "All fields are required." });
  }

  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    const user = result.rows[0];

    if (user.password !== currentPassword) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }

    await pool.query("UPDATE users SET password = $1 WHERE email = $2", [newPassword, email]);

    res.json({ message: "Password updated successfully." });
  } catch (error) {
    console.error("Error changing password:", error);
    res.status(500).json({ message: "Server error." });
  }
});

//get camp assignment based on the staff id's
app.get("/user/camps/:userID", async (req, res) => {
  const { userID } = req.params;
  try {
    const result = await pool.query(`
      SELECT hc.campid, hc.location, TO_CHAR(hc.date, 'YYYY-MM-DD') as date
      FROM staffassignment sa
      JOIN healthcamp hc ON sa.campid = hc.campid
      WHERE sa.userid = $1
    `, [userID]);
    res.json(result.rows);
  } catch (err) {
    console.error("Error getting user camps:", err);
    res.status(500).json({ message: "Server error" });
  }
});


// Start Server
app.listen(port, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${port}`);
});

module.exports = pool; // Export pool for reusability