const API_URL = "/api";

document.getElementById("loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = document.getElementById("loginButton");
    const message = document.getElementById("loginMessage");

    button.disabled = true;
    button.textContent = "LOGGING IN...";
    message.textContent = "";

    const loginData = {
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value
    };

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(loginData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed.");
        }

        localStorage.setItem("memberToken", data.token);
        localStorage.setItem("memberData", JSON.stringify(data.member));

        const paymentResponse = await fetch(`${API_URL}/payments/history`, {
            headers: { Authorization: `Bearer ${data.token}` }
        });

        const paymentData = await paymentResponse.json();

        if (!paymentResponse.ok || !paymentData.success) {
            throw new Error(paymentData.message || "Unable to check payment history.");
        }

        const payments = paymentData.payments || [];
        const hasApprovedPayment = payments.some(payment => payment.status === "approved");
        const latestPayment = payments[0];

        if (hasApprovedPayment) {
            window.location.href = "student/dashboard.html";
        } else if (latestPayment?.status === "pending") {
            window.location.href = "payment-pending.html";
        } else {
            window.location.href = "payment.html";
        }

    } catch (error) {
        message.style.color = "#ff6b6b";
        message.textContent = error.message;
    } finally {
        button.disabled = false;
        button.textContent = "LOGIN";
    }
});
