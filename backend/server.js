const express = require("express");
const cors = require("cors");
const path = require("path");
const db = require("./db");
const studentRoutes = require("./routes/studentRoutes");
const roomRoutes = require("./routes/roomRoutes");
const allocationRoutes = require("./routes/allocationRoutes");
const authRoutes = require("./routes/authRoutes");
const examRoutes = require("./routes/examRoutes");
const invigilatorRoutes = require("./routes/invigilatorRoutes");
const dutyRoutes = require("./routes/dutyRoutes");
const invigilatorAuthRoutes =require("./routes/invigilatorAuthRoutes");
const studentAuthRoutes = require("./routes/studentAuthRoutes");
const app = express();
app.use(express.static(path.join(__dirname, "../frontend")));


app.use(cors());
app.use(express.json());
app.use("/api/students", studentRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/allocate", allocationRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/exams", examRoutes);
app.use(
    "/api/invigilators",
    invigilatorRoutes
);
app.use("/api/duties", dutyRoutes);
app.use("/api/invigilator-auth",invigilatorAuthRoutes);
app.use("/api/student-auth", studentAuthRoutes);
app.get("/", (req, res) => {
    res.send("Smart Seat Allotment Backend is Running!");
});

app.get("/api/students", (req, res) => {
    db.query("SELECT * FROM students", (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                error: "Database error"
            });
        }

        res.json(results);
    });
});



const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});