const API_URL = "/api";
const isRedemptionMode = new URLSearchParams(window.location.search).get("mode") === "redemption";

const cartKey = isRedemptionMode ? "redemptionCart" : "luxuryCart";
let cart = JSON.parse(localStorage.getItem(cartKey) || "[]");

const formatNaira = amount =>
    "\u20A6" + Number(amount || 0).toLocaleString("en-NG");

function saveCart() {
    localStorage.setItem(cartKey, JSON.stringify(cart));
    renderCart();
}

function renderCart() {
    const container = document.getElementById("cartItems");
    const totalElement = document.getElementById("cartTotal");

    container.innerHTML = "";

    if (cart.length === 0) {
        container.textContent = "Your cart is currently empty.";
    }

    let total = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;

        const row = document.createElement("div");
        row.style.cssText =
            "display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 0;border-bottom:1px solid #333;";

        const details = document.createElement("div");
        details.textContent =
            `${item.name} | ${formatNaira(item.price)} x ${item.quantity}`;

        const controls = document.createElement("div");
        controls.style.cssText = "display:flex;align-items:center;gap:12px;flex-wrap:wrap;";

        const minus = document.createElement("button");
        minus.textContent = "-";
        minus.className = "action-btn";
        minus.addEventListener("click", () => changeQuantity(item.id, -1));

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.className = "action-btn";
        plus.addEventListener("click", () => changeQuantity(item.id, 1));

        const remove = document.createElement("button");
        remove.textContent = "REMOVE";
        remove.className = "action-btn";
        remove.style.marginLeft = "0";
        remove.addEventListener("click", () => removeFromCart(item.id));

        controls.append(minus, plus, remove);
        row.append(details, controls);
        container.appendChild(row);
    });

    totalElement.textContent = `TOTAL: ${formatNaira(total)}`;

    const checkoutButton = document.getElementById("checkoutButton");
    checkoutButton.disabled = cart.length === 0;
}

function addToCart(product) {
    const existing = cart.find(item => item.id === product._id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: product._id,
            name: product.name,
            price: Number(product.price),
            image: product.image,
            quantity: 1
        });
    }

    saveCart();
}

function changeQuantity(id, amount) {
    const item = cart.find(product => product.id === id);
    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(product => product.id !== id);
    }

    saveCart();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
}

async function loadShopProducts() {
    const container = document.getElementById("shopProducts");
    const message = document.getElementById("shopMessage");

    try {
        const response = await fetch(`${API_URL}/products`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error("Unable to load products.");
        }

        container.innerHTML = "";

        if (!data.products || data.products.length === 0) {
            message.textContent = "Our collection is coming soon.";
            return;
        }

        message.textContent = "";

        data.products.forEach(product => {
            const card = document.createElement("div");
            card.className = "shop-card";

            const image = document.createElement("img");
            image.src = product.image;
            image.alt = product.name;

            const content = document.createElement("div");
            content.className = "shop-card-content";

            const name = document.createElement("h3");
            name.textContent = product.name;

            const description = document.createElement("p");
            description.textContent = product.description || "";

            const price = document.createElement("div");
            price.className = "shop-price";
            price.textContent = formatNaira(product.price);

            const button = document.createElement("button");
            button.className = "action-btn";
            button.textContent = isRedemptionMode ? "ADD TO REDEMPTION CART" : "ADD TO CART";
            button.style.marginTop = "15px";
            button.addEventListener("click", () => addToCart(product));

            content.append(name, description, price, button);
            card.append(image, content);
            container.appendChild(card);
        });

    } catch (error) {
        message.textContent =
            "Unable to load our collection. Please try again.";
        console.error(error);
    }
}

document.getElementById("checkoutButton").addEventListener("click", () => {
    if (cart.length === 0) return;
    window.location.href = isRedemptionMode ? "redemption-checkout.html" : "checkout.html";
});
renderCart();
if (isRedemptionMode) {
    document.querySelector(".shop-heading h1").textContent = "REDEEM YOUR SAVINGS";
    document.querySelector(".shop-heading p").textContent = "Choose fashion items using your completed savings.";
    document.querySelector("#shoppingCart h2").textContent = "MY REDEMPTION CART";
}
loadShopProducts();






