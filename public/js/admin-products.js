const API_URL = "/api";
const token = localStorage.getItem("adminToken");

if (!token) {
    window.location.href = "login.html";
}

const productForm = document.getElementById("productForm");
const tableBody = document.getElementById("productsTableBody");
const message = document.getElementById("productsMessage");

async function loadProducts() {
    try {
        const response = await fetch(`${API_URL}/products/admin/all`, { headers: { Authorization: `Bearer ${token}` } });
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load products.");
        }

        tableBody.replaceChildren();

        if (!data.products.length) {
            tableBody.innerHTML =
                '<tr><td colspan="6">No products added yet.</td></tr>';
            return;
        }

        data.products.forEach(product => {
            const row = document.createElement("tr");

            const imageCell = document.createElement("td");
            const image = document.createElement("img");
            image.src = product.image;
            image.alt = product.name;
            image.className = "product-thumb";
            imageCell.appendChild(image);

            const nameCell = document.createElement("td");
            nameCell.textContent = product.name;

            const priceCell = document.createElement("td");
            priceCell.textContent =
                `₦${Number(product.price).toLocaleString("en-NG")}`;

            const categoryCell = document.createElement("td");
            categoryCell.textContent = product.category || "Fashion";

            const statusCell = document.createElement("td");
            statusCell.textContent =
                product.isAvailable ? "AVAILABLE" : "UNAVAILABLE";

            const actionCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.textContent = "EDIT";
            editButton.addEventListener("click", () => editProduct(product));

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "DELETE";
            deleteButton.className = "delete-product";
            deleteButton.addEventListener("click", () => deleteProduct(product._id));

            actionCell.append(editButton, deleteButton);
            row.append(
                imageCell,
                nameCell,
                priceCell,
                categoryCell,
                statusCell,
                actionCell
            );

            tableBody.appendChild(row);
        });

    } catch (error) {
        message.textContent = error.message;
    }
}

productForm.addEventListener("submit", async event => {
    event.preventDefault();

    const productId = document.getElementById("productId").value;
    const imageFile = document.getElementById("productImage").files[0];

    if (!productId && !imageFile) {
        message.textContent = "Please select a product photo.";
        return;
    }

    const formData = new FormData();

    formData.append("name", document.getElementById("productName").value.trim());
    formData.append("price", document.getElementById("productPrice").value);
    formData.append("category", document.getElementById("productCategory").value.trim());
    formData.append("description", document.getElementById("productDescription").value.trim());

    if (imageFile) {
        formData.append("image", imageFile);
    }

    const button = document.getElementById("saveProductButton");
    button.disabled = true;
    button.textContent = "SAVING...";
    message.textContent = "";

    try {
        const response = await fetch(
            productId
                ? `${API_URL}/products/${productId}`
                : `${API_URL}/products`,
            {
                method: productId ? "PUT" : "POST",
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to save product.");
        }

        message.textContent = data.message;
        resetProductForm();
        await loadProducts();

    } catch (error) {
        message.textContent = error.message;
    } finally {
        button.disabled = false;
        button.textContent = "ADD PRODUCT";
    }
});

function editProduct(product) {
    document.getElementById("productId").value = product._id;
    document.getElementById("productName").value = product.name;
    document.getElementById("productPrice").value = product.price;
    document.getElementById("productCategory").value = product.category || "";
    document.getElementById("productDescription").value = product.description || "";

    document.getElementById("formTitle").textContent = "EDIT PRODUCT";
    document.getElementById("saveProductButton").textContent = "UPDATE PRODUCT";
    document.getElementById("cancelProductEdit").style.display = "inline-block";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetProductForm() {
    productForm.reset();
    document.getElementById("productId").value = "";
    document.getElementById("formTitle").textContent = "ADD NEW PRODUCT";
    document.getElementById("saveProductButton").textContent = "ADD PRODUCT";
    document.getElementById("cancelProductEdit").style.display = "none";
}

document.getElementById("cancelProductEdit").addEventListener("click", resetProductForm);

async function deleteProduct(productId) {
    if (!confirm("Are you sure you want to permanently delete this product?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/products/${productId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to delete product.");
        }

        message.textContent = data.message;
        await loadProducts();

    } catch (error) {
        message.textContent = error.message;
    }
}

loadProducts();

