
const API_URL = "/api";

const token = localStorage.getItem("memberToken");

// CHECK LOGIN
if (!token) {
    window.location.href = "../login.html";
}

// FORMAT NAIRA
const formatNaira = (amount) => {
    return "\u20A6" + Number(amount || 0).toLocaleString("en-NG");
};

// FORMAT DATE
const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-NG", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
};

// LOAD MEMBER DASHBOARD
async function loadDashboard() {
    try {
        const response = await fetch(`${API_URL}/dashboard/member`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load dashboard.");
        }

        const dashboard = data.dashboard;

        document.getElementById("memberName").textContent =
            dashboard.member;

        document.getElementById("totalSavings").textContent =
            formatNaira(dashboard.totalSavings);

        document.getElementById("weeklyAmount").textContent =
            formatNaira(dashboard.weeklyAmount);

        document.getElementById("approvedWeeks").textContent =
            `${dashboard.approvedWeeks} / ${dashboard.totalWeeks}`;

        document.getElementById("pendingPayments").textContent =
            dashboard.pendingPayments;

        document.getElementById("planName").textContent =
            dashboard.selectedPlan
                ? dashboard.selectedPlan.name
                : "No plan selected";

        // PROGRESS
        const progress = Math.min(
            (dashboard.approvedWeeks / dashboard.totalWeeks) * 100,
            100
        );

        document.getElementById("progressFill").style.width =
            `${progress}%`;

        document.getElementById("progressText").textContent =
            `${Math.round(progress)}% completed`;

        // NEXT PAYMENT
        const next = dashboard.nextContribution;

        if (next) {
            document.getElementById("nextPayment").textContent =
                `Week ${next.weekNumber} payment deadline: ${formatDate(next.dueDate)}`;

            showPaymentReminder(next, dashboard.pendingPayments);
        } else if (dashboard.approvedWeeks >= dashboard.totalWeeks) {
            document.getElementById("nextPayment").textContent =
                "Congratulations! You have completed your 28-week programme.";
        } else {
            document.getElementById("nextPayment").textContent =
                "Your weekly payment schedule has not started yet.";
        }

        // PAYMENT HISTORY
        const history = document.getElementById("paymentHistory");

        if (!dashboard.paymentHistory.length) {
            history.innerHTML = `
                <tr>
                    <td colspan="3">No payments recorded yet.</td>
                </tr>
            `;
        } else {
            history.innerHTML = dashboard.paymentHistory.map(payment => `
                <tr>
                    <td>${formatDate(payment.createdAt)}</td>
                    <td>${formatNaira(payment.amount)}</td>
                    <td>${payment.status.toUpperCase()}</td>
                </tr>
            `).join("");
        }

    } catch (error) {
        console.error("Dashboard error:", error);

        document.getElementById("memberName").textContent =
            "Unable to load account";
    }
}

// PAYMENT REMINDER
function showPaymentReminder(contribution, pendingPayments) {
    const reminder = document.getElementById("paymentReminder");
    const message = document.getElementById("reminderMessage");

    if (pendingPayments > 0) {
        reminder.style.display = "block";
        message.textContent =
            "Your payment evidence has been submitted and is awaiting admin review.";
        return;
    }

    if (contribution.status === "due" ||
        contribution.status === "overdue") {

        reminder.style.display = "block";

        message.textContent =
            contribution.status === "overdue"
                ? "Your weekly payment is overdue. Please submit your payment evidence."
                : "Your weekly contribution is due. Please make your payment.";
    }
}

// LOAD SAVINGS REDEMPTION BALANCE
async function loadRedemptionBalance() {
    try {
        const response = await fetch(`${API_URL}/orders/redemption/balance`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load redemption balance.");
        }

        document.getElementById("redemptionTotal").textContent =
            formatNaira(data.totalSavings);

        document.getElementById("redeemedTotal").textContent =
            formatNaira(data.redeemedSavings);

        document.getElementById("availableRedemption").textContent =
            formatNaira(data.availableSavings);

        const eligibility = document.getElementById("redemptionEligibility");
        const button = document.getElementById("redeemSavingsButton");

        if (data.eligible && data.availableSavings > 0) {
            eligibility.textContent =
                "Congratulations! You have completed your 28-week programme and can redeem your available savings.";
            button.disabled = false;
        } else if (!data.eligible) {
            eligibility.textContent =
                `You have completed ${data.completedWeeks} of 28 approved weeks. Complete all 28 weeks to redeem your savings.`;
            button.disabled = true;
        } else {
            eligibility.textContent =
                "You have no available savings balance for redemption.";
            button.disabled = true;
        }

    } catch (error) {
        console.error("Redemption balance error:", error);

        document.getElementById("redemptionEligibility").textContent =
            "Unable to load redemption information. Please refresh the page.";
    }
}
// LOGOUT
document.getElementById("logoutButton").addEventListener("click", () => {
    localStorage.removeItem("memberToken");
    localStorage.removeItem("memberData");

    window.location.href = "../login.html";
});

loadDashboard();

// LOAD MEMBER FASHION ORDERS
async function loadMemberOrders() {
    const table = document.getElementById("memberOrders");

    try {
        const response = await fetch(`${API_URL}/orders/my-orders`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load fashion orders.");
        }

        if (!data.orders || data.orders.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="6">You have not placed any fashion orders yet.</td>
                </tr>
            `;
            return;
        }

        table.innerHTML = data.orders.map(order => `
            <tr>
                <td>${formatDate(order.createdAt)}</td>
                <td>${order.items.map(item =>
                    `${item.productName} × ${item.quantity}`
                ).join(", ")}</td>
                <td>${order.paymentMethod === "savings_redemption" ? "SAVINGS REDEMPTION" : "PERSONAL MONEY"}</td>
                <td>${order.deliveryName || "Not provided"} | ${order.deliveryPhone || "No phone"} | ${order.deliveryAddress || "No address"}</td>
                <td>${formatNaira(order.totalAmount)}</td>
                <td>${(order.paymentStatus || "unpaid").toUpperCase()}</td>
                <td>${(order.orderStatus || "pending").toUpperCase()}</td>
            </tr>
        `).join("");

    } catch (error) {
        console.error("Fashion orders error:", error);
        table.innerHTML = `
            <tr>
                <td colspan="6">Unable to load fashion orders.</td>
            </tr>
        `;
    }
}

loadMemberOrders();


loadRedemptionBalance();


// OPEN SAVINGS REDEMPTION SHOP
document.getElementById("redeemSavingsButton").addEventListener("click", () => {
    window.location.href = "../shop.html?mode=redemption";
});



