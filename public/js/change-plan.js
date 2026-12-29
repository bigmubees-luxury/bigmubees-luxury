
const API_URL = "/api";
const token = localStorage.getItem("memberToken");

if (!token) {
    window.location.href = "../login.html";
}

// LOAD ACTIVE SAVINGS PLANS
async function loadPlans() {
    const planSelect = document.getElementById("plan");
    const message = document.getElementById("planMessage");

    try {
        const response = await fetch(`${API_URL}/plans`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load plans.");
        }

        planSelect.innerHTML =
            '<option value="">Select a savings plan</option>';

        data.plans.forEach(plan => {
            const option = document.createElement("option");

            option.value = plan._id;
            option.textContent = `${plan.name} - \u20A6${Number(plan.weeklyAmount).toLocaleString("en-NG")} weekly`;

            planSelect.appendChild(option);
        });

        // SHOW CURRENT PLAN
        const profileResponse = await fetch(`${API_URL}/members/profile`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const profileData = await profileResponse.json();

        if (!profileResponse.ok) {
            throw new Error(profileData.message || "Unable to load member profile.");
        }

        const currentPlan = profileData.member.selectedPlan;

        if (currentPlan) {
            planSelect.value = currentPlan._id;
        }

    } catch (error) {
        message.style.color = "#ff6b6b";
        message.textContent = error.message;
    }
}

// CHANGE SAVINGS PLAN
document.getElementById("changePlanForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = document.getElementById("changePlanButton");
    const message = document.getElementById("planMessage");
    const planId = document.getElementById("plan").value;

    if (!planId) {
        message.textContent = "Please select a savings plan.";
        return;
    }

    button.disabled = true;
    button.textContent = "UPDATING...";
    message.textContent = "";

    try {
        const response = await fetch(`${API_URL}/members/change-plan`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ planId })
        });

        const data = await response.json();

        if (!response.ok || !data.success || !data.member?.selectedPlan) {
            throw new Error(data.message || "Unable to confirm savings plan update.");
        }

        const savedPlan = data.member.selectedPlan;
        document.getElementById("plan").value = savedPlan._id;

        message.style.color = "#d4af37";
        message.textContent = `Saved: ${savedPlan.name} - N${Number(savedPlan.weeklyAmount).toLocaleString("en-NG")} weekly.`;

    } catch (error) {
        message.style.color = "#ff6b6b";
        message.textContent = error.message;

    } finally {
        button.disabled = false;
        button.textContent = "UPDATE SAVINGS PLAN";
    }
});

loadPlans();




