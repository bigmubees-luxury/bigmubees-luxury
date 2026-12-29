const API_URL = "/api";
const token = localStorage.getItem("adminToken");

if (!token) {
    window.location.href = "login.html";
}

const tableBody = document.getElementById("ordersTableBody");
const message = document.getElementById("ordersMessage");

const formatNaira = amount =>
    "\u20A6" + Number(amount || 0).toLocaleString("en-NG");

let currentOrders = [];

async function loadOrders() {
    try {
        const response = await fetch(`${API_URL}/orders/admin/all`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load orders.");
        }

        currentOrders = data.orders || [];
        tableBody.replaceChildren();

        if (!data.orders || data.orders.length === 0) {
            message.textContent = "No fashion orders have been submitted yet.";
            return;
        }

        message.textContent = `${data.orders.length} order(s) found.`;

        data.orders.forEach(order => {
            const row = document.createElement("tr");

            const memberCell = document.createElement("td");
            memberCell.textContent = order.member?.fullName || "Unknown member";

            const productsCell = document.createElement("td");
            productsCell.textContent = order.items.map(item =>
                `${item.productName} x ${item.quantity}`
            ).join(", ");

            const orderTypeCell = document.createElement("td");
            orderTypeCell.textContent = order.paymentMethod === "savings_redemption" ? "SAVINGS REDEMPTION" : "PERSONAL MONEY";

            const deliveryCell = document.createElement("td");
            deliveryCell.textContent =
                `${order.deliveryName || "Not provided"} | ${order.deliveryPhone || "No phone"} | ${order.deliveryAddress || "No address"}`;

            const totalCell = document.createElement("td");
            totalCell.textContent = formatNaira(order.totalAmount);

            const paymentCell = document.createElement("td");
            paymentCell.textContent = (order.paymentStatus || "").toUpperCase();

            const receiptCell = document.createElement("td");

            if (order.paymentEvidence) {
                const receiptLink = document.createElement("a");
                receiptLink.href = order.paymentEvidence;
                receiptLink.textContent = "VIEW RECEIPT";
                receiptLink.target = "_blank";
                receiptLink.rel = "noopener noreferrer";
                receiptCell.appendChild(receiptLink);
            } else {
                receiptCell.textContent = order.paymentMethod === "savings_redemption" ? "NOT REQUIRED" : "Not uploaded";
            }

            const statusCell = document.createElement("td");
            statusCell.textContent = (order.orderStatus || "").toUpperCase();

            const actionCell = document.createElement("td");

            if (order.paymentStatus === "pending") {
                const approveButton = document.createElement("button");
                approveButton.textContent = "APPROVE";
                approveButton.addEventListener("click", () =>
                    reviewOrder(order._id, "approved")
                );

                const rejectButton = document.createElement("button");
                rejectButton.textContent = "REJECT";
                rejectButton.style.marginLeft = "5px";
                rejectButton.addEventListener("click", () =>
                    reviewOrder(order._id, "rejected")
                );

                actionCell.append(approveButton, rejectButton);
            } else if (order.paymentStatus === "approved") {
                const statusSelect = document.createElement("select");

                ["confirmed", "processing", "delivered", "cancelled"].forEach(status => {
                    const option = document.createElement("option");
                    option.value = status;
                    option.textContent = status.toUpperCase();
                    statusSelect.appendChild(option);
                });

                statusSelect.value = order.orderStatus;

                const updateButton = document.createElement("button");
                updateButton.textContent = "UPDATE";
                updateButton.style.marginLeft = "5px";
                updateButton.addEventListener("click", () =>
                    updateOrderStatus(order._id, statusSelect.value)
                );

                actionCell.append(statusSelect, updateButton);
            } else {
                actionCell.textContent = "Awaiting payment";
            }

            row.append(
                memberCell,
                productsCell,
                orderTypeCell,
                deliveryCell,
                totalCell,
                paymentCell,
                receiptCell,
                statusCell,
                actionCell
            );

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Order loading error:", error);
        message.textContent = error.message;
    }
}

async function reviewOrder(orderId, status) {
    const decision = status === "approved" ? "approve" : "reject";
    const order = currentOrders.find(item => item._id === orderId);
    const description = order?.paymentMethod === "savings_redemption" ? "savings redemption request" : "personal-money order payment";

    if (!confirm(`Are you sure you want to ${decision} this ${description}?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/orders/admin/${orderId}/payment`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to review order.");
        }

        message.textContent = data.message;
        await loadOrders();

    } catch (error) {
        message.textContent = error.message;
    }
}

async function updateOrderStatus(orderId, orderStatus) {
    try {
        const response = await fetch(`${API_URL}/orders/admin/${orderId}/status`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ orderStatus })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to update order status.");
        }

        message.textContent = data.message;
        await loadOrders();

    } catch (error) {
        message.textContent = error.message;
    }
}

loadOrders();







