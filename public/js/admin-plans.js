
const API_URL = "/api";
const token = localStorage.getItem("adminToken");

if (!token) {
    window.location.href = "login.html";
}

const message = document.getElementById("plansMessage");
const tableBody = document.getElementById("plansTableBody");
const planForm = document.getElementById("planForm");

// LOAD SAVINGS PLANS
async function loadPlans() {
    try {
        const response = await fetch(`${API_URL}/plans`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load plans.");
        }

        tableBody.replaceChildren();

        const plans = data.plans || [];

        if (!plans.length) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 5;
            cell.textContent = "No savings plans found.";
            row.appendChild(cell);
            tableBody.appendChild(row);
            return;
        }

        plans.forEach(plan => {
            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = plan.name;

            const amountCell = document.createElement("td");
            amountCell.textContent =
                `₦${Number(plan.weeklyAmount).toLocaleString("en-NG")}`;

            const durationCell = document.createElement("td");
            durationCell.textContent = `${plan.durationWeeks} weeks`;

            const statusCell = document.createElement("td");
            statusCell.textContent = plan.isActive ? "ACTIVE" : "INACTIVE";

            const actionCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.textContent = "EDIT";
            editButton.addEventListener("click", () => editPlan(plan));

            actionCell.appendChild(editButton);

            if (plan.isActive) {
                const deactivateButton = document.createElement("button");
                deactivateButton.textContent = "DEACTIVATE";
                deactivateButton.className = "deactivate-button";

                deactivateButton.addEventListener("click", () => {
                    deactivatePlan(plan._id);
                });

                actionCell.appendChild(deactivateButton);
            }

            row.append(
                nameCell,
                amountCell,
                durationCell,
                statusCell,
                actionCell
            );

            tableBody.appendChild(row);
        });

        message.textContent = `${plans.length} savings plan(s) found.`;

    } catch (error) {
        message.textContent = error.message;
    }
}

// CREATE OR UPDATE PLAN
planForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const planId = document.getElementById("planId").value;
    const button = document.getElementById("savePlanButton");

    const planData = {
        name: document.getElementById("planName").value.trim(),
        weeklyAmount: Number(document.getElementById("weeklyAmount").value),
        durationWeeks: Number(document.getElementById("durationWeeks").value),
        description: document.getElementById("description").value.trim()
    };

    button.disabled = true;
    button.textContent = "SAVING...";

    try {
        const response = await fetch(
            planId
                ? `${API_URL}/plans/${planId}`
                : `${API_URL}/plans`,
            {
                method: planId ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(planData)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to save plan.");
        }

        message.textContent = data.message || "Plan saved successfully.";

        resetPlanForm();
        await loadPlans();

    } catch (error) {
        message.textContent = error.message;

    } finally {
        button.disabled = false;
        button.textContent = "CREATE PLAN";
    }
});

// EDIT PLAN
function editPlan(plan) {
    document.getElementById("planId").value = plan._id;
    document.getElementById("planName").value = plan.name;
    document.getElementById("weeklyAmount").value = plan.weeklyAmount;
    document.getElementById("durationWeeks").value = plan.durationWeeks;
    document.getElementById("description").value = plan.description || "";

    document.getElementById("formTitle").textContent = "EDIT SAVINGS PLAN";
    document.getElementById("savePlanButton").textContent = "UPDATE PLAN";
    document.getElementById("cancelEditButton").style.display = "inline-block";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// CANCEL EDIT
function resetPlanForm() {
    planForm.reset();

    document.getElementById("planId").value = "";
    document.getElementById("durationWeeks").value = 28;
    document.getElementById("formTitle").textContent = "CREATE NEW SAVINGS PLAN";
    document.getElementById("savePlanButton").textContent = "CREATE PLAN";
    document.getElementById("cancelEditButton").style.display = "none";
}

document.getElementById("cancelEditButton").addEventListener("click", resetPlanForm);

// DEACTIVATE PLAN
async function deactivatePlan(planId) {
    if (!confirm("Are you sure you want to deactivate this plan?")) {
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/plans/${planId}/deactivate`,
            {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to deactivate plan.");
        }

        message.textContent = data.message || "Plan deactivated successfully.";
        await loadPlans();

    } catch (error) {
        message.textContent = error.message;
    }
}

loadPlans();
