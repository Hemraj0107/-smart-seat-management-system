const express = require("express");
const router = express.Router();

const db = require("../db");

// GET all rooms
router.get("/", (req, res) => {
    db.query("SELECT * FROM rooms", (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                error: "Database error"
            });
        }

        res.json(results);
    });
});

// ADD a new room
router.post("/", (req, res) => {
    const { room_number, rows_count, columns_count, capacity } = req.body;

    const sql = `
        INSERT INTO rooms
        (room_number, rows_count, columns_count, capacity)
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        sql,
        [room_number, rows_count, columns_count, capacity],
        (err, result) => {
            if (err) {
                console.error(err);
                return res.status(500).json({
                    error: "Failed to add room",
                    details: err.message
                });
            }

            res.json({
                message: "Room added successfully",
                room_id: result.insertId
            });
        }
    );
});

module.exports = router;