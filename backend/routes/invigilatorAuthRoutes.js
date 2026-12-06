const express = require("express");
const router = express.Router();
const db = require("../db");
const bcrypt = require("bcryptjs");

router.post("/login", (req, res) => {

    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            error: "Username and password are required"
        });
    }

    const sql = `
        SELECT id, name, employee_id, username, password
        FROM invigilators
        WHERE username = ?
    `;

    db.query(sql, [username], async (err, results) => {

        if (err) {
            console.error(err);

            return res.status(500).json({
                error: "Database error"
            });
        }

        if (results.length === 0) {
            return res.status(401).json({
                error: "Invalid username or password"
            });
        }

        const invigilator = results[0];

        const passwordMatch =
            await bcrypt.compare(
                password,
                invigilator.password
            );

        if (!passwordMatch) {
            return res.status(401).json({
                error: "Invalid username or password"
            });
        }

        res.json({
            message: "Login successful",
            id: invigilator.id,
            name: invigilator.name,
            employee_id: invigilator.employee_id,
            username: invigilator.username
        });
    });
});
module.exports = router;