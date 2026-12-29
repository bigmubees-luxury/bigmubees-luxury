const API_URL = "/api";
const token = localStorage.getItem("memberToken");

const cart = JSON.parse(localStorage.getItem("redemptionCart") || "[]");

const formatNaira = amount =>
    "\u20A6" + Number(amount || 0).toLocaleString("en-NG");

const itemsContainer = document.getElementById("checkoutItems");
const totalElement = document.getElementById("checkoutTotal");
const balanceElement = document.getElementById("availableBalance");
const message = document.getElementById("checkoutMessage");
const form = document.getElementById("redemptionForm");
const button = document.getElementById("submitRedemption");

let availableSavings = 0;

if (!token) {
    window.location.href = "login.html";
}

function displayCart() {
    itemsContainer.innerHTML = "";

    if (cart.length === 0) {
        message.textContent = "Your shopping cart is empty.";
        button.disabled = true;
        return;
    }

    let total = 0;

    cart.forEach(item => {
        const itemTotal = Number(item.price) * Number(item.quantity);
        total += itemTotal;

        const row = document.createElement("div");
        row.className = "checkout-item";

        const name = document.createElement("span");
        name.textContent = `${item.name} � ${item.quantity}`;

        const price = document.createElement("strong");
        price.textContent = formatNaira(itemTotal);

        row.append(name, price);
        itemsContainer.appendChild(row);
    });

    totalElement.textContent = `TOTAL: ${formatNaira(total)}`;
}

async function loadAvailableSavings() {
    try {
        const response = await fetch(
            `${API_URL}/orders/redemption/balance`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load savings balance.");
        }

        availableSavings = Number(data.availableSavings || 0);

        balanceElement.textContent =
            `AVAILABLE SAVINGS: ${formatNaira(availableSavings)}`;

        const total = cart.reduce(
            (sum, item) => sum + Number(item.price) * Number(item.quantity),
            0
        );

        if (!data.eligible) {
            message.textContent =
                "You must complete all 28 approved contribution weeks before redeeming.";
            button.disabled = true;
        } else if (cart.length === 0) {
            button.disabled = true;
        } else if (total > availableSavings) {
            message.textContent =
                "Your selected products exceed your available savings.";
            button.disabled = true;
        } else {
            button.disabled = false;
            message.textContent = "Your savings are available for this order.";
        }

    } catch (error) {
        console.error("Savings balance error:", error);
        balanceElement.textContent = "Unable to load available savings.";
        message.textContent = error.message;
        button.disabled = true;
    }
}

form.addEventListener("submit", async event => {
    event.preventDefault();

    if (!token || cart.length === 0) {
        message.textContent = "Please log in and select products.";
        return;
    }

    const deliveryName = document.getElementById("deliveryName").value.trim();
    const deliveryPhone = document.getElementById("deliveryPhone").value.trim();
    const deliveryAddress = document.getElementById("deliveryAddress").value.trim();

    if (!deliveryName || !deliveryPhone || !deliveryAddress) {
        message.textContent = "Please complete all delivery information.";
        return;
    }

    const total = cart.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.quantity),
        0
    );

    if (total > availableSavings) {
        message.textContent = "Your order exceeds your available savings.";
        return;
    }

    button.disabled = true;
    message.textContent = "Submitting your redemption request...";

    try {
        const response = await fetch(`${API_URL}/orders/redemption`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                deliveryName,
                deliveryPhone,
                deliveryAddress,
                items: cart.map(item => ({
                    productId: item.id,
                    quantity: Number(item.quantity)
                }))
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to submit redemption request.");
        }

        localStorage.removeItem("redemptionCart");

        itemsContainer.innerHTML = "";
        totalElement.textContent = "TOTAL: ?0";
        form.reset();

        message.textContent =
            `Redemption request submitted successfully. Order reference: ${data.order._id}. Your savings will only be deducted after admin approval.`;

    } catch (error) {
        console.error("Redemption checkout error:", error);
        message.textContent = error.message;
        button.disabled = false;
    }
});

displayCart();
loadAvailableSavings();

