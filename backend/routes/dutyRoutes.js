const express = require("express");
const router = express.Router();

const db = require("../db");

// ==========================================
// GET ALL DUTIES
// ==========================================
router.get("/", (req, res) => {

    const sql = `
        SELECT
            d.id,
            d.invigilator_id,
            i.name AS invigilator_name,
            i.employee_id,

            e.id AS exam_id,
            e.subject_code,
            e.subject_name,
            e.exam_date,
            e.exam_time,

            r.id AS room_id,
            r.room_number,

            COUNT(sa.id) AS student_count

        FROM invigilator_duties d

        JOIN invigilators i
            ON d.invigilator_id = i.id

        JOIN exams e
            ON d.exam_id = e.id

        JOIN rooms r
            ON d.room_id = r.id

        LEFT JOIN seat_allocations sa
            ON sa.exam_id = d.exam_id
            AND sa.room_id = d.room_id

        GROUP BY
            d.id,
            d.invigilator_id,
            i.name,
            i.employee_id,
            e.id,
            e.subject_code,
            e.subject_name,
            e.exam_date,
            e.exam_time,
            r.id,
            r.room_number

        ORDER BY
            e.exam_date,
            e.exam_time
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


// ==========================================
// ASSIGN DUTY
// ==========================================
router.post("/", (req, res) => {

    const {
        invigilator_id,
        exam_id,
        room_id
    } = req.body;


    // ------------------------------------------
    // CHECK REQUIRED VALUES
    // ------------------------------------------
    if (!invigilator_id || !exam_id || !room_id) {

        return res.status(400).json({
            error: "Invigilator, exam and room are required"
        });
    }


    // ------------------------------------------
    // CHECK ROOM CONFLICT
    // ------------------------------------------
    const roomCheckSql = `
        SELECT id
        FROM invigilator_duties
        WHERE exam_id = ?
        AND room_id = ?
    `;


    db.query(
        roomCheckSql,
        [exam_id, room_id],
        (err, roomResults) => {

            if (err) {

                console.error(err);

                return res.status(500).json({
                    error: "Database error"
                });
            }


            // Room already has an invigilator
            if (roomResults.length > 0) {

                return res.status(409).json({
                    error: "This room already has an invigilator assigned for this exam"
                });
            }


            // ------------------------------------------
            // CHECK INVIGILATOR TIME CONFLICT
            // ------------------------------------------
            const timeCheckSql = `
                SELECT d.id
                FROM invigilator_duties d

                JOIN exams e
                    ON d.exam_id = e.id

                JOIN exams selected_exam
                    ON selected_exam.id = ?

                WHERE d.invigilator_id = ?

                AND e.exam_date = selected_exam.exam_date
                AND e.exam_time = selected_exam.exam_time
            `;


            db.query(
                timeCheckSql,
                [exam_id, invigilator_id],
                (err, timeResults) => {

                    if (err) {

                        console.error(err);

                        return res.status(500).json({
                            error: "Database error"
                        });
                    }


                    // Invigilator already has another exam
                    // at the same date and time
                    if (timeResults.length > 0) {

                        return res.status(409).json({
                            error: "This invigilator is already assigned to another exam at the same time"
                        });
                    }


                    // ------------------------------------------
                    // INSERT NEW DUTY
                    // ------------------------------------------
                    const insertSql = `
                        INSERT INTO invigilator_duties
                        (invigilator_id, exam_id, room_id)
                        VALUES (?, ?, ?)
                    `;


                    db.query(
                        insertSql,
                        [
                            invigilator_id,
                            exam_id,
                            room_id
                        ],
                        (err, result) => {

                            if (err) {

                                console.error(err);

                                return res.status(500).json({
                                    error: "Failed to assign exam duty"
                                });
                            }


                            res.json({
                                message: "Exam duty assigned successfully",
                                id: result.insertId
                            });

                        }
                    );

                }
            );

        }
    );

});


// ==========================================
// EXPORT ROUTER
// ==========================================
// ==========================================
// DELETE DUTY
// ==========================================
// ==========================================
// DELETE DUTY
// ==========================================
router.delete("/:id", (req, res) => {

    const dutyId = req.params.id;

    // First find the exam and room connected
    // to this duty
    const findSql = `
        SELECT exam_id, room_id
        FROM invigilator_duties
        WHERE id = ?
    `;

    db.query(findSql, [dutyId], (err, dutyResults) => {

        if (err) {
            console.error(err);

            return res.status(500).json({
                error: "Database error"
            });
        }

        if (dutyResults.length === 0) {
            return res.status(404).json({
                error: "Exam duty not found"
            });
        }

        const examId = dutyResults[0].exam_id;
        const roomId = dutyResults[0].room_id;


        // Delete seat allocations for this exam and room
        const deleteSeatsSql = `
            DELETE FROM seat_allocations
            WHERE exam_id = ?
            AND room_id = ?
        `;

        db.query(
            deleteSeatsSql,
            [examId, roomId],
            (err) => {

                if (err) {
                    console.error(err);

                    return res.status(500).json({
                        error: "Failed to delete seat allocations"
                    });
                }


                // Delete the duty
                const deleteDutySql = `
                    DELETE FROM invigilator_duties
                    WHERE id = ?
                `;

                db.query(
                    deleteDutySql,
                    [dutyId],
                    (err) => {

                        if (err) {
                            console.error(err);

                            return res.status(500).json({
                                error: "Failed to delete exam duty"
                            });
                        }

                        res.json({
                            message: "Exam duty and seating data deleted successfully"
                        });

                    }
                );

            }
        );

    });
});
module.exports = router;
