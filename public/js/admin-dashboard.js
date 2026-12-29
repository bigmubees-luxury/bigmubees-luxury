
const API_URL = "/api";
const token = localStorage.getItem("adminToken");

if (!token) {
    window.location.href = "login.html";
}

const formatNaira = (amount) =>
    "₦" + Number(amount || 0).toLocaleString("en-NG");

const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
};

// LOAD ADMIN DASHBOARD
async function loadAdminDashboard() {
    const message = document.getElementById("adminDashboardMessage");

    try {
        const response = await fetch(`${API_URL}/admin/dashboard`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load admin dashboard.");
        }

        const dashboard = data.dashboard || data;

        document.getElementById("totalMembers").textContent =
            dashboard.totalMembers ?? 0;

        document.getElementById("pendingPayments").textContent =
            dashboard.pendingPayments ?? 0;

        document.getElementById("rejectedPayments").textContent =
            dashboard.rejectedPayments ?? 0;

        document.getElementById("totalSavings").textContent =
            formatNaira(dashboard.totalSavings);

        // RECENT PAYMENT ACTIVITIES
        const tableBody = document.getElementById("recentPayments");
        tableBody.replaceChildren();

        const payments = dashboard.recentPayments || [];

        if (!payments.length) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 5;
            cell.textContent = "No payment activities yet.";

            row.appendChild(cell);
            tableBody.appendChild(row);
        } else {
            payments.forEach(payment => {
                const row = document.createElement("tr");

                const memberCell = document.createElement("td");
                memberCell.textContent =
                    payment.member?.fullName || "Unknown member";

                const amountCell = document.createElement("td");
                amountCell.textContent = formatNaira(payment.amount);

                const planCell = document.createElement("td");
                planCell.textContent =
                    payment.plan?.name || "Unknown plan";

                const statusCell = document.createElement("td");
                statusCell.textContent =
                    (payment.status || "unknown").toUpperCase();

                const dateCell = document.createElement("td");
                dateCell.textContent = formatDate(payment.createdAt);

                row.append(
                    memberCell,
                    amountCell,
                    planCell,
                    statusCell,
                    dateCell
                );

                tableBody.appendChild(row);
            });
        }

        message.textContent = "Dashboard loaded successfully.";

    } catch (error) {
        console.error("Admin dashboard error:", error);
        message.textContent = error.message;
    }
}

// ADMIN LOGOUT
document.getElementById("adminLogoutButton").addEventListener("click", () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");

    window.location.href = "login.html";
});

loadAdminDashboard();
