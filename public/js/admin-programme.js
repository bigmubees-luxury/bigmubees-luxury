
const API_URL = "/api";
const token = localStorage.getItem("adminToken");

if (!token) {
    window.location.href = "login.html";
}

const form = document.getElementById("programmeForm");
const message = document.getElementById("programmeMessage");

// LOAD PROGRAMME SETTINGS
async function loadProgramme() {
    try {
        const response = await fetch(`${API_URL}/programme`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load programme.");
        }

        const programme = data.programme;

        if (!programme) return;

        document.getElementById("programmeName").value =
            programme.name || "BIGMUBEE'S LUXURY Savings Programme";

        document.getElementById("startDate").value =
            programme.startDate
                ? new Date(programme.startDate).toISOString().split("T")[0]
                : "";

        document.getElementById("durationWeeks").value =
            programme.durationWeeks || 28;

        document.getElementById("programmeStatus").value =
            String(programme.isOpen);

    } catch (error) {
        message.textContent = error.message;
    }
}

// SAVE PROGRAMME SETTINGS
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = document.getElementById("saveProgrammeButton");

    const programmeData = {
        name: document.getElementById("programmeName").value.trim(),
        startDate: document.getElementById("startDate").value,
        durationWeeks: Number(document.getElementById("durationWeeks").value),
        isOpen: document.getElementById("programmeStatus").value === "true"
    };

    button.disabled = true;
    button.textContent = "SAVING...";

    try {
        const response = await fetch(`${API_URL}/programme`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(programmeData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to save programme settings.");
        }

        message.textContent =
            data.message || "Programme settings updated successfully.";

    } catch (error) {
        message.textContent = error.message;

    } finally {
        button.disabled = false;
        button.textContent = "SAVE PROGRAMME SETTINGS";
    }
});

loadProgramme();
