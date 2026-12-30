
const API_URL = "/api";

// LOAD AVAILABLE SAVINGS PLANS
async function loadPlans() {
    const planSelect = document.getElementById("plan");

    try {
        const response = await fetch(`${API_URL}/plans`);
        const data = await response.json();

        planSelect.innerHTML = '<option value="">Select a savings plan</option>';

        if (!data.success || !data.plans.length) {
            planSelect.innerHTML = '<option value="">No plans available</option>';
            return;
        }

        data.plans.forEach(plan => {
            const option = document.createElement("option");
            option.value = plan._id;
            option.textContent =
                `${plan.name} - \u20A6${plan.weeklyAmount.toLocaleString()} weekly`;
            planSelect.appendChild(option);
        });

    } catch (error) {
        planSelect.innerHTML = '<option value="">Unable to load plans</option>';
        console.error(error);
    }
}

// REGISTER MEMBER
document.getElementById("registerForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const acceptPolicies = document.getElementById("acceptPolicies");
    const policyMessage = document.getElementById("registerMessage");

    if (!acceptPolicies || !acceptPolicies.checked) {
        policyMessage.style.color = "#ff6b6b";
        policyMessage.textContent = "Please accept the Terms and Conditions and Privacy Policy before registering.";
        return;
    }

    const button = document.getElementById("registerButton");
    const message = document.getElementById("registerMessage");

    button.disabled = true;
    button.textContent = "CREATING ACCOUNT...";
    message.textContent = "";

    const memberData = {
        fullName: document.getElementById("fullName").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        password: document.getElementById("password").value,
        planId: document.getElementById("plan").value
    };

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(memberData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Registration failed.");
        }

        localStorage.setItem("memberToken", data.token);
        localStorage.setItem("memberData", JSON.stringify(data.member));

        message.style.color = "#d4af37";
        message.textContent = "Registration successful!";

        // Payment page will be created next.
        window.location.href = "payment.html";

    } catch (error) {
        message.style.color = "#ff6b6b";
        message.textContent = error.message;

        button.disabled = false;
        button.textContent = "CREATE ACCOUNT";
    }
});

loadPlans();

