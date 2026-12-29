const API_URL = "/api";
const token = localStorage.getItem("adminToken");

if (!token) {
    window.location.href = "login.html";
}

const formatNaira = amount =>
    "\u20A6" + Number(amount || 0).toLocaleString("en-NG");

const formatDate = date =>
    date ? new Date(date).toLocaleDateString("en-NG") : "N/A";

// LOAD PENDING PAYMENTS
async function loadPendingPayments() {
    const message = document.getElementById("paymentsMessage");
    const tableBody = document.getElementById("paymentsTableBody");

    try {
        const response = await fetch(`${API_URL}/payments/pending`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load pending payments.");
        }

        const payments = data.payments || [];

        tableBody.replaceChildren();

        if (!payments.length) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 8;
            cell.textContent = "No pending payments.";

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

                const typeCell = document.createElement("td");
                typeCell.textContent =
                    payment.paymentType === "extra"
                        ? "EXTRA SAVINGS"
                        : "WEEKLY CONTRIBUTION";

                const planCell = document.createElement("td");
                planCell.textContent =
                    payment.plan?.name || "Unknown plan";

                const dateCell = document.createElement("td");
                dateCell.textContent = formatDate(payment.createdAt);

                const evidenceCell = document.createElement("td");
                const evidenceLink = document.createElement("a");

                evidenceLink.href = payment.evidence;
                evidenceLink.target = "_blank";
                evidenceLink.rel = "noopener noreferrer";
                evidenceLink.textContent = "View Evidence";
                evidenceLink.className = "evidence-link";

                evidenceCell.appendChild(evidenceLink);

                const noteCell = document.createElement("td");
                const noteInput = document.createElement("input");

                noteInput.type = "text";
                noteInput.className = "review-input";
                noteInput.placeholder = "Optional note";

                noteCell.appendChild(noteInput);

                const actionCell = document.createElement("td");

                const approveButton = document.createElement("button");
                approveButton.textContent = "Approve";
                approveButton.className = "approve-button";

                approveButton.addEventListener("click", () => {
                    reviewPayment(payment._id, "approved", noteInput.value);
                });

                const rejectButton = document.createElement("button");
                rejectButton.textContent = "Reject";
                rejectButton.className = "reject-button";

                rejectButton.addEventListener("click", () => {
                    reviewPayment(payment._id, "rejected", noteInput.value);
                });

                actionCell.append(approveButton, rejectButton);

                row.append(
                    memberCell,
                    amountCell,
                    typeCell,
                    planCell,
                    dateCell,
                    evidenceCell,
                    noteCell,
                    actionCell
                );

                tableBody.appendChild(row);
            });
        }

        message.textContent = `${payments.length} pending payment(s).`;

    } catch (error) {
        console.error("Payment loading error:", error);
        message.textContent = error.message;
    }
}

// APPROVE OR REJECT PAYMENT
async function reviewPayment(paymentId, status, adminNote) {
    const message = document.getElementById("paymentsMessage");

    const confirmed = window.confirm(
        `Are you sure you want to ${status} this payment?`
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            `${API_URL}/payments/review/${paymentId}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    status,
                    adminNote
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Payment review failed.");
        }

        message.textContent = data.message;
        await loadPendingPayments();

    } catch (error) {
        console.error("Payment review error:", error);
        message.textContent = error.message;
    }
}

loadPendingPayments();

