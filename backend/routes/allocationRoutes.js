const express = require("express");
const router = express.Router();

const db = require("../db");
const allocateSeats = require("../algorithms/allocateSeats");

// POST /api/allocate
router.post("/", (req, res) => {

    const { exam_id, room_id } = req.body;

    if (!exam_id || !room_id) {
        return res.status(400).json({
            error: "exam_id and room_id are required"
        });
    }

    // Get room
    db.query(
        "SELECT * FROM rooms WHERE id = ?",
        [room_id],
        (err, rooms) => {

            if (err) {
                console.error(err);
                return res.status(500).json({
                    error: "Database error while finding room"
                });
            }

            if (rooms.length === 0) {
                return res.status(404).json({
                    error: "Room not found"
                });
            }

            const room = rooms[0];

            // Get all students
            db.query(
                "SELECT * FROM students ORDER BY id",
                (err, students) => {

                    if (err) {
                        console.error(err);
                        return res.status(500).json({
                            error: "Database error while finding students"
                        });
                    }

                    if (students.length === 0) {
                        return res.status(404).json({
                            error: "No students found"
                        });
                    }

                    // Check room capacity
                    if (students.length > room.capacity) {
                        return res.status(400).json({
                            error: "Not enough seats in the room",
                            students: students.length,
                            capacity: room.capacity
                        });
                    }

                    // Generate seat allocations
                    const allocations = allocateSeats(students, room);

                    // Remove old allocations for this exam and room
                    db.query(
                        "DELETE FROM seat_allocations WHERE exam_id = ? AND room_id = ?",
                        [exam_id, room_id],
                        (err) => {

                            if (err) {
                                console.error(err);
                                return res.status(500).json({
                                    error: "Failed to clear old allocations"
                                });
                            }

                            // Insert new allocations
                            let completed = 0;

                            allocations.forEach((allocation) => {

                                db.query(
                                    `INSERT INTO seat_allocations
                                    (student_id, room_id, exam_id, row_number, column_number)
                                    VALUES (?, ?, ?, ?, ?)`,
                                    [
                                        allocation.student_id,
                                        allocation.room_id,
                                        exam_id,
                                        allocation.row_number,
                                        allocation.column_number
                                    ],
                                    (err) => {

                                        if (err) {
                                            console.error(err);

                                            return res.status(500).json({
                                                error: "Failed to insert seat allocation"
                                            });
                                        }

                                        completed++;

                                        if (completed === allocations.length) {

                                            res.json({
                                                message: "Seats allocated successfully",
                                                exam_id: exam_id,
                                                room_id: room_id,
                                                students_allocated: completed,
                                                allocations: allocations
                                            });

                                        }

                                    }
                                );

                            });

                        }
                    );

                }
            );

        }
    );

});


// GET /api/allocate
// View allocations
router.get("/", (req, res) => {

    const sql = `
        SELECT
           
    sa.id,
    sa.exam_id,
    sa.room_id,
    sa.student_id,
    s.usn,
    s.name,
    r.room_number,
    e.subject_code,
    e.subject_name,
    sa.row_number,
    sa.column_number
        FROM seat_allocations sa
        JOIN students s ON sa.student_id = s.id
        JOIN rooms r ON sa.room_id = r.id
        JOIN exams e ON sa.exam_id = e.id
        ORDER BY sa.row_number, sa.column_number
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

module.exports = router;