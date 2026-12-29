
const API_URL = "/api";
const token = localStorage.getItem("adminToken");

if (!token) {
    window.location.href = "login.html";
}

// FORMAT NAIRA
function formatNaira(amount) {
    return "₦" + Number(amount || 0).toLocaleString("en-NG");
}

// LOAD ALL MEMBERS
async function loadMembers() {
    const message = document.getElementById("membersMessage");
    const tableBody = document.getElementById("membersTableBody");

    try {
        const response = await fetch(`${API_URL}/admin/members`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to retrieve members.");
        }

        const members = data.members || [];

        tableBody.replaceChildren();

        if (!members.length) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 7;
            cell.textContent = "No registered members found.";

            row.appendChild(cell);
            tableBody.appendChild(row);
        } else {
            members.forEach(member => {
                const row = document.createElement("tr");

                const values = [
                    member.fullName || "N/A",
                    member.email || "N/A",
                    member.phone || "N/A",
                    member.selectedPlan?.name || "No plan selected",
                    formatNaira(member.selectedPlan?.weeklyAmount || 0),
                    formatNaira(member.totalSavings || 0),
                    (member.accountStatus || "active").toUpperCase()
                ];

                values.forEach(value => {
                    const cell = document.createElement("td");
                    cell.textContent = value;
                    row.appendChild(cell);
                });

                tableBody.appendChild(row);
            });
        }

        message.textContent = `${members.length} member(s) found.`;

    } catch (error) {
        console.error("Member loading error:", error);
        message.textContent = error.message;
    }
}

loadMembers();
