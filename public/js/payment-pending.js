const API_URL = "/api";
const token = localStorage.getItem("memberToken");
const message = document.getElementById("pendingMessage");

async function checkPaymentStatus() {
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/payments/history`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to check payment status.");
        }

        const payments = data.payments || [];
        const hasApprovedPayment = payments.some(payment => payment.status === "approved");
        const latestPayment = payments[0];

        if (hasApprovedPayment) {
            window.location.href = "student/dashboard.html";
        } else if (!latestPayment || latestPayment.status === "rejected") {
            window.location.href = "payment.html";
        } else {
            message.textContent = "Your payment is still awaiting admin approval. Please check again later.";
        }

    } catch (error) {
        message.textContent = error.message;
    }
}

document.getElementById("checkPaymentButton").addEventListener("click", checkPaymentStatus);

document.getElementById("logoutButton").addEventListener("click", () => {
    localStorage.removeItem("memberToken");
    localStorage.removeItem("memberData");
    window.location.href = "login.html";
});

checkPaymentStatus();
