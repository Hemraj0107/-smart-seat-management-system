function allocateSeats(students, room) {
    const allocations = [];

    let studentIndex = 0;

    for (let row = 1; row <= room.rows_count; row++) {
        for (let column = 1; column <= room.columns_count; column++) {

            // Stop when all students are assigned
            if (studentIndex >= students.length) {
                return allocations;
            }

            allocations.push({
                student_id: students[studentIndex].id,
                room_id: room.id,
                row_number: row,
                column_number: column
            });

            studentIndex++;
        }
    }

    return allocations;
}

module.exports = allocateSeats;