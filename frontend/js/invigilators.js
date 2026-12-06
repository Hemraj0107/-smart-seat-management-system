const form = document.getElementById("invigilatorForm");
const message = document.getElementById("message");
const table = document.getElementById("invigilatorTable");


// ADD INVIGILATOR

form.addEventListener("submit", async function (event) {

    event.preventDefault();

    const name = document.getElementById("name").value;
    const employee_id = document.getElementById("employee_id").value;
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    try {

        const response = await fetch(
            "/api/invigilators",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name,
                    employee_id,
                    username,
                    password
                })
            }
        );

        const data = await response.json();

        if (response.ok) {

            message.style.color = "green";
            message.textContent =
                "Invigilator added successfully!";

            form.reset();

            loadInvigilators();

        } else {

            message.style.color = "red";
            message.textContent =
                data.error || "Failed to add invigilator";
        }

    } catch (error) {

        console.error(error);

        message.style.color = "red";
        message.textContent =
            "Cannot connect to server";
    }

});


// LOAD INVIGILATORS

async function loadInvigilators() {

    try {

        const response = await fetch(
            "/api/invigilators"
        );

        const invigilators = await response.json();

        table.innerHTML = "";

        invigilators.forEach(invigilator => {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${invigilator.id}</td>
                <td>${invigilator.name}</td>
                <td>${invigilator.employee_id}</td>
                <td>${invigilator.username}</td>
            `;

            table.appendChild(row);

        });

    } catch (error) {

        console.error(error);

    }

}


// LOAD DATA WHEN PAGE OPENS

loadInvigilators();