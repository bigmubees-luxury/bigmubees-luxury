
const API_URL = "/api";

document.getElementById("adminLoginForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = document.getElementById("adminLoginButton");
    const message = document.getElementById("adminLoginMessage");

    button.disabled = true;
    button.textContent = "AUTHENTICATING...";
    message.textContent = "";

    const loginData = {
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value
    };

    try {
        const response = await fetch(`${API_URL}/admin/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(loginData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Admin login failed.");
        }

        localStorage.setItem("adminToken", data.token);
        localStorage.setItem("adminData", JSON.stringify(data.admin));

        message.style.color = "#d4af37";
        message.textContent = "Login successful!";

        window.location.href = "dashboard.html";

    } catch (error) {
        message.style.color = "#ff6b6b";
        message.textContent = error.message;

    } finally {
        button.disabled = false;
        button.textContent = "ADMIN LOGIN";
    }
});
