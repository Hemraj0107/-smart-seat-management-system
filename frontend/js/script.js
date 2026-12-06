const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const username =
        document.getElementById("username").value;

    const password =
        document.getElementById("password").value;

    const message =
        document.getElementById("message");

    try {

        const response = await fetch(
            "/api/auth/login",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    username: username,
                    password: password
                })
            }
        );

        const data = await response.json();

        if (response.ok) {

            message.style.color = "green";

            message.textContent =
                "Login successful!";

            console.log(data);

            // Go to Admin Dashboard
            window.location.href =
                "dashboard.html";

        } else {

            message.style.color = "red";

            message.textContent =
                data.error || "Login failed";

        }

    } catch (error) {

        console.error(error);

        message.style.color = "red";

        message.textContent =
            "Cannot connect to server";

    }

});