const express = require("express");
const multer = require("multer");
const csv = require("csv-parser");
const fs = require("fs");

const db = require("../db");

const router = express.Router();

const upload = multer({
    dest: "backend/uploads/"
});

router.post("/upload", upload.single("file"), (req, res) => {

    if (!req.file) {
        return res.status(400).json({
            error: "Please upload a CSV file"
        });
    }

    const students = [];

    fs.createReadStream(req.file.path)
        .pipe(csv())
        .on("data", (row) => {
            students.push(row);
        })
        .on("end", () => {

            const sql = `
                INSERT INTO students
               (usn, name, branch, semester, section)
VALUES ?
                
            `;

            const values = students.map(student => [
                student.usn,
                student.name,
                student.branch,
                student.semester,
                student.section
                
            ]);

            db.query(sql, [values], (err, result) => {

                fs.unlinkSync(req.file.path);

                if (err) {
                    console.error(err);

                    return res.status(500).json({
                        error: "Failed to insert students",
                        details: err.message
                    });
                }

                res.json({
                    message: "Students uploaded successfully",
                    count: result.affectedRows
                });
            });
        });
});
// ==========================================
// STUDENT SEAT LOOKUP
// ==========================================
router.get("/seat/:usn", (req, res) => {

    const usn = req.params.usn;

    const sql = `
        SELECT
            s.usn,
            s.name,
            s.branch,
            s.semester,
            e.subject_code,
            e.subject_name,
            e.exam_date,
            e.exam_time,
            r.room_number,
            sa.row_number,
            sa.column_number
        FROM seat_allocations sa

        JOIN students s
            ON sa.student_id = s.id

        JOIN exams e
            ON sa.exam_id = e.id

        JOIN rooms r
            ON sa.room_id = r.id

        WHERE s.usn = ?

        ORDER BY e.exam_date, e.exam_time
    `;

    db.query(sql, [usn], (err, results) => {

        if (err) {
            console.error(err);

            return res.status(500).json({
                error: "Database error"
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                error: "No seat allocation found for this USN"
            });
        }

        res.json(results);
    });
});

module.exports = router;