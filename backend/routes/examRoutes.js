const express = require("express");
const router = express.Router();

const db = require("../db");

// GET all exams
router.get("/", (req, res) => {

    const sql = `
        SELECT *
        FROM exams
        ORDER BY exam_date, exam_time
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error(err);

            return res.status(500).json({
                error: "Database error"
            });
        }

        res.json(results);
    });

});


// GET single exam
router.get("/:id", (req, res) => {

    const examId = req.params.id;

    db.query(
        "SELECT * FROM exams WHERE id = ?",
        [examId],
        (err, results) => {

            if (err) {
                console.error(err);

                return res.status(500).json({
                    error: "Database error"
                });
            }

            if (results.length === 0) {

                return res.status(404).json({
                    error: "Exam not found"
                });

            }

            res.json(results[0]);

        }
    );

});


// ADD exam
router.post("/", (req, res) => {

    const {
        subject_code,
        subject_name,
        exam_date,
        exam_time
    } = req.body;


    if (
        !subject_code ||
        !subject_name ||
        !exam_date ||
        !exam_time
    ) {

        return res.status(400).json({
            error: "All exam details are required"
        });

    }


    const sql = `
        INSERT INTO exams
        (subject_code, subject_name, exam_date, exam_time)
        VALUES (?, ?, ?, ?)
    `;


    db.query(
        sql,
        [
            subject_code,
            subject_name,
            exam_date,
            exam_time
        ],
        (err, result) => {

            if (err) {
                console.error(err);

                return res.status(500).json({
                    error: "Failed to add exam",
                    details: err.message
                });
            }


            res.json({
                message: "Exam added successfully",
                exam_id: result.insertId
            });

        }
    );

});


// DELETE exam
// DELETE EXAM
router.delete("/:id", (req, res) => {

    const examId = req.params.id;

    // 1. Delete seat allocations
    const deleteSeatsSql = `
        DELETE FROM seat_allocations
        WHERE exam_id = ?
    `;

    db.query(deleteSeatsSql, [examId], (err) => {

        if (err) {
            console.error(err);

            return res.status(500).json({
                error: "Failed to delete seat allocations"
            });
        }

        // 2. Delete invigilator duties
        const deleteDutiesSql = `
            DELETE FROM invigilator_duties
            WHERE exam_id = ?
        `;

        db.query(deleteDutiesSql, [examId], (err) => {

            if (err) {
                console.error(err);

                return res.status(500).json({
                    error: "Failed to delete exam duties"
                });
            }

            // 3. Delete exam
            const deleteExamSql = `
                DELETE FROM exams
                WHERE id = ?
            `;

            db.query(deleteExamSql, [examId], (err, result) => {

                if (err) {
                    console.error(err);

                    return res.status(500).json({
                        error: "Failed to delete exam"
                    });
                }

                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        error: "Exam not found"
                    });
                }

                res.json({
                    message: "Exam and related data deleted successfully"
                });

            });

        });

    });

});


module.exports = router;