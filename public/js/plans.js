const API_URL = "/api";

async function loadSavingsPlans() {
    const container = document.getElementById("plansContainer");
    const message = document.getElementById("plansMessage");

    try {
        message.textContent = "Loading savings plans...";

        const response = await fetch(`${API_URL}/plans`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load savings plans.");
        }

        container.replaceChildren();

        if (!data.plans || data.plans.length === 0) {
            message.textContent = "No active savings plans are available yet.";
            return;
        }

        data.plans.forEach(plan => {
            const card = document.createElement("article");
            card.className = "savings-plan-card";

            const name = document.createElement("h3");
            name.textContent = plan.name;

            const amount = document.createElement("h2");
            amount.textContent =
                `₦${Number(plan.weeklyAmount).toLocaleString("en-NG")}`;

            const frequency = document.createElement("p");
            frequency.textContent = "Weekly contribution";

            const duration = document.createElement("p");
            duration.textContent = `${plan.durationWeeks || 28} weeks savings cycle`;

            const description = document.createElement("p");
            description.textContent = plan.description || "";

            const total = document.createElement("p");
            total.textContent =
                `Total planned contribution: ₦${(
                    Number(plan.weeklyAmount) * Number(plan.durationWeeks || 28)
                ).toLocaleString("en-NG")}`;

            const button = document.createElement("a");
            button.href = "register.html";
            button.className = "primary-btn";
            button.textContent = "GET STARTED";

            card.append(name, amount, frequency, duration, description, total, button);
            container.appendChild(card);
        });

        message.textContent = "";

    } catch (error) {
        message.textContent = error.message;
    }
}

loadSavingsPlans();
