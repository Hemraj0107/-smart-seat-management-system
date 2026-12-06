const express = require("express");
const db = require("../db");

const router = express.Router();
const bcrypt = require("bcryptjs");

// STUDENT LOGIN
router.post("/login", (req, res) => {

    const { usn, password } = req.body;

    if (!usn || !password) {
        return res.status(400).json({
            error: "USN and password are required"
        });
    }

    const sql = `
        SELECT
            id,
            usn,
            name,
            branch,
            semester,
            section,
            password
        FROM students
        WHERE usn = ?
    `;

    db.query(sql, [usn], async (err, results) => {

        if (err) {
            console.error(err);

            return res.status(500).json({
                error: "Database error"
            });
        }

        if (results.length === 0) {
            return res.status(401).json({
                error: "Invalid USN or password"
            });
        }

        const student = results[0];

        const passwordMatch = await bcrypt.compare(
            password,
            student.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                error: "Invalid USN or password"
            });
        }

        res.json({
            message: "Login successful",

            id: student.id,
            usn: student.usn,
            name: student.name,
            branch: student.branch,
            semester: student.semester,
            section: student.section
        });
    });
});
// CHANGE STUDENT PASSWORD
router.put("/change-password", (req, res) => {

    const { usn, currentPassword, newPassword } = req.body;

    if (!usn || !currentPassword || !newPassword) {
        return res.status(400).json({
            error: "All password fields are required"
        });
    }

    if (newPassword.length < 6) {
        return res.status(400).json({
            error: "New password must be at least 6 characters"
        });
    }

    const sql = `
        SELECT id, password
        FROM students
        WHERE usn = ?
    `;

    db.query(sql, [usn], async (err, results) => {

        if (err) {
            console.error(err);

            return res.status(500).json({
                error: "Database error"
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                error: "Student not found"
            });
        }

        const student = results[0];

        const passwordMatch = await bcrypt.compare(
            currentPassword,
            student.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                error: "Current password is incorrect"
            });
        }

        const hashedPassword = await bcrypt.hash(
            newPassword,
            10
        );

        const updateSql = `
            UPDATE students
            SET password = ?
            WHERE usn = ?
        `;

        db.query(
            updateSql,
            [hashedPassword, usn],
            (err) => {

                if (err) {
                    console.error(err);

                    return res.status(500).json({
                        error: "Failed to change password"
                    });
                }

                res.json({
                    message: "Password changed successfully"
                });
            }
        );
    });
});
module.exports = router;