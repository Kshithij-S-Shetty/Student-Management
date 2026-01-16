const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors({
    origin: "http://localhost:5500",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type"]
}));

app.use(express.json());

// ================================
// MongoDB Connection
// ================================
mongoose.connect("mongodb://127.0.0.1:27017/studentDB")
    .then(() => console.log("MongoDB connected"))
    .catch(err => console.error("MongoDB connection error:", err));

// ================================
// Student Schema & Model
// ================================
const studentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    roll: { type: String, required: true, unique: true },
    course: { type: String, required: true }
});

const Student = mongoose.model("Student", studentSchema);

app.get("/", (req, res) => {
    res.send("Student Management Backend is running");
});

// ================================
// GET all students
// ================================
app.get("/students", async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (err) {
        res.status(500).json({ message: "Error fetching students" });
    }
});

// ================================
// ADD student (POST)
// ================================
app.post("/students", async (req, res) => {
    try {
        const { name, roll, course } = req.body;

        if (!name || !roll || !course) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const exists = await Student.findOne({ roll });
        if (exists) {
            return res.status(400).json({ message: "Roll number already exists" });
        }

        const newStudent = new Student({ name, roll, course });
        await newStudent.save();

        res.status(201).json(newStudent);

    } catch (err) {
        res.status(500).json({ message: "Error adding student" });
    }
});

// ================================
// DELETE student
// ================================
app.delete("/students/:roll", async (req, res) => {
    try {
        const roll = req.params.roll;

        const deleted = await Student.findOneAndDelete({ roll });

        if (!deleted) {
            return res.status(404).json({ message: "Student not found" });
        }

        res.json({ message: "Student deleted successfully" });

    } catch (err) {
        res.status(500).json({ message: "Error deleting student" });
    }
});

// ================================
// UPDATE student
// ================================
app.put("/students/:roll", async (req, res) => {
    try {
        const roll = req.params.roll;
        const { name, course } = req.body;

        if (!name || !course) {
            return res.status(400).json({ message: "Name and course are required" });
        }

        const updated = await Student.findOneAndUpdate(
            { roll },
            { name, course },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Student not found" });
        }

        res.json(updated);

    } catch (err) {
        res.status(500).json({ message: "Error updating student" });
    }
});

// ================================
// Server Start
// ================================
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
