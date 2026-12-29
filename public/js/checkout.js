const API_URL = "/api";
const token = localStorage.getItem("memberToken");

const cart = JSON.parse(localStorage.getItem("luxuryCart") || "[]");

const formatNaira = amount =>
    "\u20A6" + Number(amount || 0).toLocaleString("en-NG");

const itemsContainer = document.getElementById("checkoutItems");
const totalElement = document.getElementById("checkoutTotal");
const message = document.getElementById("checkoutMessage");
const form = document.getElementById("checkoutForm");

if (!token) {
    window.location.href = "login.html";
}

if (cart.length === 0) {
    message.textContent = "Your shopping cart is empty.";
    form.querySelector("button").disabled = true;
} else {
    let total = 0;

    cart.forEach(item => {
        total += Number(item.price) * Number(item.quantity);

        const row = document.createElement("div");
        row.className = "checkout-item";

        const name = document.createElement("span");
        name.textContent = `${item.name} × ${item.quantity}`;

        const price = document.createElement("strong");
        price.textContent = formatNaira(item.price * item.quantity);

        row.append(name, price);
        itemsContainer.appendChild(row);
    });

    totalElement.textContent = `TOTAL: ${formatNaira(total)}`;
}

form.addEventListener("submit", async event => {
    event.preventDefault();

    const deliveryName = document.getElementById("deliveryName").value.trim();
    const deliveryPhone = document.getElementById("deliveryPhone").value.trim();
    const deliveryAddress = document.getElementById("deliveryAddress").value.trim();

    if (!deliveryName || !deliveryPhone || !deliveryAddress) {
        message.textContent = "Please complete all delivery information.";
        return;
    }

    const file = document.getElementById("paymentEvidence").files[0];
    const button = document.getElementById("submitOrderButton");

    if (!token || cart.length === 0 || !file) {
        message.textContent = "Please log in, add products and upload your receipt.";
        return;
    }

    button.disabled = true;
    message.textContent = "Creating your order...";

    try {
        const orderResponse = await fetch(`${API_URL}/orders`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                deliveryName: document.getElementById("deliveryName").value.trim(),
                deliveryPhone: document.getElementById("deliveryPhone").value.trim(),
                deliveryAddress: document.getElementById("deliveryAddress").value.trim(),
                items: cart.map(item => ({
                    productId: item.id,
                    quantity: Number(item.quantity)
                }))
            })
        });

        const orderData = await orderResponse.json();

        if (!orderResponse.ok || !orderData.success) {
            throw new Error(orderData.message || "Unable to create order.");
        }

        const order = orderData.order;

        if (!order || !order._id) {
            throw new Error("Order created, but its reference was not returned. Contact support before retrying.");
        }

        message.textContent = "Order created. Uploading your receipt...";

        const paymentForm = new FormData();
        paymentForm.append("evidence", file);

        const paymentResponse = await fetch(
            `${API_URL}/orders/${order._id}/payment`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: paymentForm
            }
        );

        const paymentData = await paymentResponse.json();

        if (!paymentResponse.ok || !paymentData.success) {
            throw new Error(
                paymentData.message ||
                `Order ${order._id} was created, but receipt submission failed. Keep this reference and contact support.`
            );
        }

        localStorage.removeItem("luxuryCart");

        message.textContent =
            "Your order and payment receipt have been submitted successfully. Await admin approval.";

        form.reset();
        form.querySelector("button").disabled = true;

    } catch (error) {
        console.error("Checkout error:", error);
        message.textContent = error.message;
        button.disabled = false;
    }
});


