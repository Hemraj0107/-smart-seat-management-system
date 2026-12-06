const express = require("express");
const router = express.Router();

const db = require("../db");


// GET all invigilators

router.get("/", (req, res) => {

    const sql = `
        SELECT
            id,
            name,
            employee_id,
            username
        FROM invigilators
        ORDER BY id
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


// ADD new invigilator

router.post("/", (req, res) => {

    const {
        name,
        employee_id,
        username,
        password
    } = req.body;


    if (
        !name ||
        !employee_id ||
        !username ||
        !password
    ) {

        return res.status(400).json({
            error: "All fields are required"
        });

    }


    const sql = `
        INSERT INTO invigilators
        (name, employee_id, username, password)
        VALUES (?, ?, ?, ?)
    `;


    db.query(
        sql,
        [
            name,
            employee_id,
            username,
            password
        ],
        (err, result) => {

            if (err) {

                console.error(err);

                return res.status(500).json({
                    error: "Failed to add invigilator",
                    details: err.message
                });

            }


            res.json({

                message:
                    "Invigilator added successfully",

                invigilator_id:
                    result.insertId

            });

        }
    );

});


module.exports = router;