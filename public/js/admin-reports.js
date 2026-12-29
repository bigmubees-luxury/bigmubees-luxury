
const API_URL = "/api";
const token = localStorage.getItem("adminToken");

if (!token) {
    window.location.href = "login.html";
}

const formatNaira = amount =>
    "₦" + Number(amount || 0).toLocaleString("en-NG");

const formatDate = date =>
    date ? new Date(date).toLocaleDateString("en-NG") : "N/A";

// LOAD FINANCIAL REPORTS
async function loadReports() {
    const message = document.getElementById("reportsMessage");

    try {
        const response = await fetch(`${API_URL}/admin/dashboard`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load financial reports.");
        }

        const report = data.dashboard || data;

        document.getElementById("reportMembers").textContent =
            report.totalMembers ?? 0;

        document.getElementById("reportSavings").textContent =
            formatNaira(report.totalSavings);

        document.getElementById("reportPending").textContent =
            report.pendingPayments ?? 0;

        document.getElementById("reportRejected").textContent =
            report.rejectedPayments ?? 0;

        // RECENT PAYMENT RECORDS
        const tableBody = document.getElementById("reportPayments");
        tableBody.replaceChildren();

        const payments = report.recentPayments || [];

        if (!payments.length) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 5;
            cell.textContent = "No financial activities available.";

            row.appendChild(cell);
            tableBody.appendChild(row);
        } else {
            payments.forEach(payment => {
                const row = document.createElement("tr");

                const values = [
                    payment.member?.fullName || "Unknown member",
                    formatNaira(payment.amount),
                    payment.plan?.name || "Unknown plan",
                    (payment.status || "unknown").toUpperCase(),
                    formatDate(payment.createdAt)
                ];

                values.forEach(value => {
                    const cell = document.createElement("td");
                    cell.textContent = value;
                    row.appendChild(cell);
                });

                tableBody.appendChild(row);
            });
        }

        message.textContent = "Financial reports updated successfully.";

    } catch (error) {
        console.error("Financial reports error:", error);
        message.textContent = error.message;
    }
}

// REFRESH REPORTS
document.getElementById("refreshReports").addEventListener("click", loadReports);

// PRINT REPORT
document.getElementById("printReports").addEventListener("click", () => {
    window.print();
});

loadReports();
