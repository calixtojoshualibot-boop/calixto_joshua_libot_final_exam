import express from "express";
import cors from "cors";

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Serve built frontend in production
import { existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.join(__dirname, "dist");

if (existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get("*", (_req, res) => {
    if (!_req.path.startsWith("/api")) {
      res.sendFile(path.join(distPath, "index.html"));
    }
  });
}

// In-memory storage
let students = [
  {
    id: "2024-0001",
    fullName: "Juan Dela Cruz",
    course: "BS Computer Science",
    yearLevel: "3rd Year",
    email: "juan.delacruz@example.com",
  },
  {
    id: "2024-0002",
    fullName: "Maria Santos",
    course: "BS Information Technology",
    yearLevel: "2nd Year",
    email: "maria.santos@example.com",
  },
  {
    id: "2024-0003",
    fullName: "Carlos Reyes",
    course: "BS Computer Engineering",
    yearLevel: "4th Year",
    email: "carlos.reyes@example.com",
  },
];

let nextId = 4;

function generateStudentId() {
  const id = `2024-${String(nextId).padStart(4, "0")}`;
  nextId++;
  return id;
}

// Utility: validate student fields
function validateStudent(body) {
  const errors = [];
  if (!body.fullName || body.fullName.trim() === "") {
    errors.push("Full Name is required.");
  }
  if (!body.course || body.course.trim() === "") {
    errors.push("Course is required.");
  }
  if (!body.yearLevel || body.yearLevel.trim() === "") {
    errors.push("Year Level is required.");
  }
  if (!body.email || body.email.trim() === "") {
    errors.push("Email Address is required.");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    errors.push("Email Address is invalid.");
  }
  return errors;
}

// GET all students
app.get("/api/students", (_req, res) => {
  res.json(students);
});

// GET single student by ID
app.get("/api/students/:id", (req, res) => {
  const student = students.find((s) => s.id === req.params.id);
  if (!student) {
    return res.status(404).json({ error: "Student not found." });
  }
  res.json(student);
});

// POST create a new student
app.post("/api/students", (req, res) => {
  const errors = validateStudent(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  // Check for duplicate email
  const emailExists = students.find(
    (s) => s.email.toLowerCase() === req.body.email.trim().toLowerCase()
  );
  if (emailExists) {
    return res
      .status(409)
      .json({ errors: ["A student with this email address already exists."] });
  }

  const newStudent = {
    id: generateStudentId(),
    fullName: req.body.fullName.trim(),
    course: req.body.course.trim(),
    yearLevel: req.body.yearLevel.trim(),
    email: req.body.email.trim(),
  };

  students.push(newStudent);
  res.status(201).json(newStudent);
});

// PUT update an existing student
app.put("/api/students/:id", (req, res) => {
  const index = students.findIndex((s) => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Student not found." });
  }

  const errors = validateStudent(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  // Check for duplicate email (excluding current student)
  const emailExists = students.find(
    (s) =>
      s.id !== req.params.id &&
      s.email.toLowerCase() === req.body.email.trim().toLowerCase()
  );
  if (emailExists) {
    return res
      .status(409)
      .json({ errors: ["A student with this email address already exists."] });
  }

  students[index] = {
    id: req.params.id,
    fullName: req.body.fullName.trim(),
    course: req.body.course.trim(),
    yearLevel: req.body.yearLevel.trim(),
    email: req.body.email.trim(),
  };

  res.json(students[index]);
});

// DELETE a student
app.delete("/api/students/:id", (req, res) => {
  const index = students.findIndex((s) => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Student not found." });
  }

  const deleted = students.splice(index, 1)[0];
  res.json({ message: "Student deleted successfully.", student: deleted });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
