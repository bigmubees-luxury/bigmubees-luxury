const API_URL = "/api";
const token = localStorage.getItem("memberToken");

let hasApprovedPayment = false;
let weeklyPlanAmount = 0;

if (!token) {
    window.location.href = "login.html";
}

const paymentTypeInput = document.getElementById("paymentType");
const amountInput = document.getElementById("amount");
const amountHelp = document.getElementById("amountHelp");
const paymentMessage = document.getElementById("paymentMessage");
const submitButton = document.getElementById("submitButton");

// UPDATE AMOUNT FIELD BASED ON PAYMENT TYPE
function updatePaymentType() {
    const isExtra = paymentTypeInput.value === "extra";

    if (isExtra) {
        amountInput.readOnly = false;
        amountInput.value = "";
        amountInput.min = "1";

        amountHelp.textContent =
            "Enter any extra savings amount from ?1 upward. This will not replace or advance your weekly contribution.";

    } else {
        amountInput.readOnly = true;
        amountInput.value = weeklyPlanAmount;
        amountInput.min = weeklyPlanAmount;

        amountHelp.textContent =
            "Your weekly contribution must exactly match your selected plan amount.";
    }
}

// LOAD MEMBER'S SELECTED PLAN
async function loadPaymentDetails() {
    try {
        const response = await fetch(`${API_URL}/members/profile`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load payment details.");
        }

        const member = data.member;
        const plan = member.selectedPlan;

        if (!plan) {
            throw new Error("Please select a savings plan first.");
        }

        weeklyPlanAmount = Number(plan.weeklyAmount);

        document.getElementById("planName").textContent = plan.name;

        document.getElementById("weeklyAmount").textContent =
            `₦${weeklyPlanAmount.toLocaleString("en-NG")}`;

        // Extra savings is only available after the first weekly
        // contribution has been approved.
        const extraOption = paymentTypeInput.querySelector(
            'option[value="extra"]'
        );

        extraOption.disabled = !hasApprovedPayment;

        const requestedType = new URLSearchParams(window.location.search).get("type");

        if (hasApprovedPayment && requestedType === "extra") {
            paymentTypeInput.value = "extra";
        } else {
            paymentTypeInput.value = "weekly";
        }

        updatePaymentType();

    } catch (error) {
        paymentMessage.textContent = error.message;
    }
}

// PAYMENT TYPE CHANGE
paymentTypeInput.addEventListener("change", updatePaymentType);

// SUBMIT PAYMENT EVIDENCE
document.getElementById("paymentForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const amount = Number(amountInput.value);
    const paymentType = paymentTypeInput.value;
    const evidence = document.getElementById("evidence").files[0];

    if (!evidence) {
        paymentMessage.textContent = "Please upload your payment evidence.";
        return;
    }

    if (!Number.isFinite(amount) || amount < 1) {
        paymentMessage.textContent = "Enter a valid payment amount.";
        return;
    }

    if (paymentType === "weekly" && amount !== weeklyPlanAmount) {
        paymentMessage.textContent =
            "Your weekly payment must match your selected plan amount.";
        return;
    }

    if (paymentType === "extra" && !hasApprovedPayment) {
        paymentMessage.textContent =
            "Extra savings is available after your first weekly contribution is approved.";
        return;
    }

    const formData = new FormData();

    formData.append("amount", amount);
    formData.append("paymentType", paymentType);
    formData.append("evidence", evidence);

    submitButton.disabled = true;
    submitButton.textContent = "SUBMITTING...";
    paymentMessage.textContent = "";

    try {
        const response = await fetch(`${API_URL}/payments/submit`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Payment submission failed.");
        }

        paymentMessage.style.color = "#d4af37";

        paymentMessage.textContent =
            "Payment evidence submitted successfully. Awaiting admin review.";

        if (!hasApprovedPayment) {
            window.location.href = "payment-pending.html";
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "PAYMENT UNDER REVIEW";

    } catch (error) {
        paymentMessage.style.color = "#ff6b6b";
        paymentMessage.textContent = error.message;

        submitButton.disabled = false;
        submitButton.textContent = "SUBMIT PAYMENT EVIDENCE";
    }
});

// CHECK PAYMENT STATUS WHEN PAGE OPENS
async function checkExistingPaymentStatus() {
    try {
        const response = await fetch(`${API_URL}/payments/history`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to check payment status.");
        }

        const payments = data.payments || [];

        hasApprovedPayment = payments.some(
            payment => payment.status === "approved"
        );

        const hasPendingPayment = payments.some(
            payment => payment.status === "pending"
        );

        // First payment still awaiting approval.
        if (!hasApprovedPayment && hasPendingPayment) {
            window.location.href = "payment-pending.html";
            return;
        }

        await loadPaymentDetails();

        // Existing member with a pending payment cannot submit another.
        if (hasApprovedPayment && hasPendingPayment) {
            paymentMessage.style.color = "#d4af37";
            paymentMessage.textContent =
                "You already have a payment awaiting admin review. Please wait before submitting another.";

            submitButton.disabled = true;
            submitButton.textContent = "PAYMENT UNDER REVIEW";
        }

    } catch (error) {
        paymentMessage.textContent = error.message;
    }
}

checkExistingPaymentStatus();


