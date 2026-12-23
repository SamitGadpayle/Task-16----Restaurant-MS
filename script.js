// ===============================
// Local Storage
// ===============================

let restaurant = JSON.parse(
    localStorage.getItem("restaurant")
) || {};

let menuItems = JSON.parse(
    localStorage.getItem("menuItems")
) || [];

let orders = JSON.parse(
    localStorage.getItem("orders")
) || [];

let cart = [];

function saveData() {

    localStorage.setItem(
        "restaurant", JSON.stringify(restaurant)
    );

    localStorage.setItem(
        "menuItems", JSON.stringify(menuItems)
    );

    localStorage.setItem(
        "orders", JSON.stringify(orders)
    );

    updateDashboard();
}

// Generate unique IDs

function generateId() {
    return Date.now() + Math.floor(Math.random() * 1000);
}

// Format currency

function money(amount) {
    return "₹" + Number(amount).toFixed(2);
}

// Escape user-entered text before displaying in HTML

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

}

// ===============================
// Navigation
// ===============================

function showSection(sectionId, button) {

    document.querySelectorAll(".page")
        .forEach(page => {
            page.classList.remove("active-page");
        });

    document.getElementById(sectionId)
        .classList.add("active-page");

    document.querySelectorAll(".nav-btn")
        .forEach(btn => {
            btn.classList.remove("active");
        });

    button.classList.add("active");

    const titles = {
        dashboard: "Dashboard",
        restaurant: "Restaurant Details",
        menu: "Menu Management",
        orders: "Customer Orders",
        billing: "Billing"
    };

    document.getElementById("pageTitle")
        .textContent = titles[sectionId];

    if (sectionId === "billing") {
        loadBillOrders();
    }

    updateDashboard();
}

// ===============================
// Current Date
// ===============================

document.getElementById("currentDate")
    .textContent = new Date().toLocaleDateString(
        "en-IN",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

// ===============================
// Restaurant Management
// ===============================

document.getElementById("restaurantForm")
.addEventListener("submit", function(event) {

    event.preventDefault();

    restaurant = {

        name: document.getElementById(
            "restaurantName"
        ).value.trim(),

        owner: document.getElementById(
            "ownerName"
        ).value.trim(),

        phone: document.getElementById(
            "restaurantPhone"
        ).value.trim(),

        email: document.getElementById(
            "restaurantEmail"
        ).value.trim(),

        address: document.getElementById(
            "restaurantAddress"
        ).value.trim()

    };

    saveData();
    displayRestaurant();

    alert("Restaurant details saved successfully!");

});

function displayRestaurant() {

    const info = document.getElementById(
        "restaurantInfo"
    );

    if (!restaurant.name) {

        info.textContent = "No restaurant details saved.";
        return;
    }

    document.getElementById("restaurantName")
        .value = restaurant.name;

    document.getElementById("ownerName")
        .value = restaurant.owner;

    document.getElementById("restaurantPhone")
        .value = restaurant.phone;

    document.getElementById("restaurantEmail")
        .value = restaurant.email;

    document.getElementById("restaurantAddress")
        .value = restaurant.address;

    info.innerHTML = `

        <p><strong>Restaurant:</strong>
        ${escapeHTML(restaurant.name)}</p>

        <p><strong>Owner:</strong>
        ${escapeHTML(restaurant.owner)}</p>

        <p><strong>Phone:</strong>
        ${escapeHTML(restaurant.phone)}</p>

        <p><strong>Email:</strong>
        ${escapeHTML(restaurant.email)}</p>

        <p><strong>Address:</strong>
        ${escapeHTML(restaurant.address)}</p>

    `;

}

function deleteRestaurant() {

    if (!confirm("Delete restaurant details?")) {
        return;
    }

    restaurant = {};

    document.getElementById("restaurantForm")
        .reset();

    saveData();
    displayRestaurant();
}

// ===============================
// Menu Management - Create & Update
// ===============================

document.getElementById("menuForm")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const id = document.getElementById(
        "menuId"
    ).value;

    const item = {

        id: id ? Number(id) : generateId(),

        name: document.getElementById(
            "foodName"
        ).value.trim(),

        category: document.getElementById(
            "foodCategory"
        ).value,

        price: Number(document.getElementById(
            "foodPrice"
        ).value),

        status: document.getElementById(
            "foodStatus"
        ).value

    };

    if (id) {

        menuItems = menuItems.map(existing =>
            existing.id === Number(id)
                ? item
                : existing
        );

    } else {

        menuItems.push(item);

    }

    saveData();
    resetMenuForm();
    renderMenu();
    loadMenuOptions();

    alert("Menu item saved successfully!");

});

// ===============================
// View Menu Items
// ===============================

function renderMenu() {

    const table = document.getElementById(
        "menuTable"
    );

    const search = document.getElementById(
        "menuSearch"
    ).value.toLowerCase();

    const filtered = menuItems.filter(item =>
        item.name.toLowerCase().includes(search) ||
        item.category.toLowerCase().includes(search)
    );

    table.innerHTML = "";

    if (filtered.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="6">No menu items found.</td>
            </tr>
        `;

        return;
    }

    filtered.forEach(item => {

        table.innerHTML += `

            <tr>

                <td>${item.id}</td>

                <td>${escapeHTML(item.name)}</td>

                <td>${escapeHTML(item.category)}</td>

                <td>${money(item.price)}</td>

                <td>
                    <span class="status
                    ${item.status === "Available"
                        ? "success" : "unavailable"}">
                        ${item.status}
                    </span>
                </td>

                <td>

                    <button class="edit-btn"
                    onclick="editMenu(${item.id})">
                        Edit
                    </button>

                    <button class="delete-btn"
                    onclick="deleteMenu(${item.id})">
                        Delete
                    </button>

                </td>

            </tr>

        `;

    });

}

// ===============================
// Edit Menu Item
// ===============================

function editMenu(id) {

    const item = menuItems.find(
        item => item.id === id
    );

    if (!item) return;

    document.getElementById("menuId")
        .value = item.id;

    document.getElementById("foodName")
        .value = item.name;

    document.getElementById("foodCategory")
        .value = item.category;

    document.getElementById("foodPrice")
        .value = item.price;

    document.getElementById("foodStatus")
        .value = item.status;

    document.getElementById("menuForm")
        .scrollIntoView({ behavior: "smooth" });

}

// ===============================
// Delete Menu Item
// ===============================

function deleteMenu(id) {

    if (!confirm("Delete this menu item?")) {
        return;
    }

    menuItems = menuItems.filter(
        item => item.id !== id
    );

    saveData();
    renderMenu();
    loadMenuOptions();
}

function resetMenuForm() {

    document.getElementById("menuForm")
        .reset();

    document.getElementById("menuId")
        .value = "";

}

// ===============================
// Load Menu into Order Dropdown
// ===============================

function loadMenuOptions() {

    const select = document.getElementById(
        "orderItem"
    );

    select.innerHTML = `
        <option value="">Select Food</option>
    `;

    menuItems
        .filter(item => item.status === "Available")
        .forEach(item => {

            const option = document.createElement("option");

            option.value = item.id;

            option.textContent =
                item.name + " - " + money(item.price);

            select.appendChild(option);

        });

}

// ===============================
// Add Items to Customer Order
// ===============================

function addOrderItem() {

    const id = Number(
        document.getElementById("orderItem").value
    );

    const quantity = Number(
        document.getElementById("quantity").value
    );

    const item = menuItems.find(
        item => item.id === id
    );

    if (!item || !Number.isInteger(quantity)
        || quantity < 1) {

        alert("Select a food item and valid quantity.");
        return;
    }

    const existing = cart.find(
        cartItem => cartItem.id === id
    );

    if (existing) {

        existing.quantity += quantity;

    } else {

        cart.push({

            id: item.id,
            name: item.name,
            price: item.price,
            quantity: quantity

        });

    }

    renderCart();
}

// ===============================
// Display Order Cart
// ===============================

function renderCart() {

    const table = document.getElementById(
        "cartTable"
    );

    table.innerHTML = "";

    let total = 0;

    cart.forEach((item, index) => {

        const subtotal = item.price * item.quantity;

        total += subtotal;

        table.innerHTML += `

            <tr>

                <td>${escapeHTML(item.name)}</td>

                <td>${item.quantity}</td>

                <td>${money(subtotal)}</td>

                <td>

                    <button type="button"
                    class="delete-btn"
                    onclick="removeCartItem(${index})">
                        Remove
                    </button>

                </td>

            </tr>

        `;

    });

    document.getElementById("cartTotal")
        .textContent = "Total: " + money(total);

}

function removeCartItem(index) {

    cart.splice(index, 1);
    renderCart();

}

// ===============================
// Create & Update Customer Order
// ===============================

document.getElementById("orderForm")
.addEventListener("submit", function(event) {

    event.preventDefault();

    if (cart.length === 0) {

        alert("Add at least one food item.");
        return;

    }

    const id = document.getElementById(
        "orderId"
    ).value;

    const existing = orders.find(
        order => order.id === Number(id)
    );

    if (existing && existing.paid) {

        alert("Paid orders cannot be edited.");
        return;

    }

    const total = cart.reduce(
        (sum, item) =>
            sum + item.price * item.quantity,
        0
    );

    const order = {

        id: id ? Number(id) : generateId(),

        customer: document.getElementById(
            "customerName"
        ).value.trim(),

        table: Number(document.getElementById(
            "tableNumber"
        ).value),

        items: cart.map(item => ({ ...item })),

        total: total,

        status: document.getElementById(
            "orderStatus"
        ).value,

        paid: false,

        date: existing
            ? existing.date
            : new Date().toISOString()

    };

    if (id) {

        orders = orders.map(oldOrder =>
            oldOrder.id === Number(id)
                ? order
                : oldOrder
        );

    } else {

        orders.push(order);

    }

    saveData();
    resetOrderForm();
    renderOrders();

    alert("Order saved successfully!");

});

// ===============================
// View Customer Orders
// ===============================

function renderOrders() {

    const table = document.getElementById(
        "orderTable"
    );

    const search = document.getElementById(
        "orderSearch"
    ).value.toLowerCase();

    const filtered = orders.filter(order =>
        order.customer.toLowerCase().includes(search) ||
        String(order.id).includes(search)
    );

    table.innerHTML = "";

    if (filtered.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="6">No orders found.</td>
            </tr>
        `;

        return;
    }

    filtered.forEach(order => {

        table.innerHTML += `

            <tr>

                <td>${order.id}</td>

                <td>${escapeHTML(order.customer)}</td>

                <td>${order.table}</td>

                <td>${money(order.total)}</td>

                <td>

                    <select
                    onchange="updateStatus(
                        ${order.id}, this.value
                    )">

                        ${[
                            "Pending",
                            "Preparing",
                            "Ready",
                            "Completed"
                        ].map(status => `
                            <option
                            ${order.status === status
                                ? "selected" : ""}>
                                ${status}
                            </option>
                        `).join("")}

                    </select>

                    ${order.paid
                        ? '<span class="status success">Paid</span>'
                        : ""}

                </td>

                <td>

                    <button class="edit-btn"
                    onclick="editOrder(${order.id})">
                        Edit
                    </button>

                    <button class="delete-btn"
                    onclick="deleteOrder(${order.id})">
                        Delete
                    </button>

                </td>

            </tr>

        `;

    });

}

// ===============================
// Edit Customer Order
// ===============================

function editOrder(id) {

    const order = orders.find(
        order => order.id === id
    );

    if (!order) return;

    if (order.paid) {

        alert("Paid orders cannot be edited.");
        return;

    }

    document.getElementById("orderId")
        .value = order.id;

    document.getElementById("customerName")
        .value = order.customer;

    document.getElementById("tableNumber")
        .value = order.table;

    document.getElementById("orderStatus")
        .value = order.status;

    cart = order.items.map(item => ({ ...item }));

    renderCart();

    document.getElementById("orderForm")
        .scrollIntoView({ behavior: "smooth" });

}

// ===============================
// Update Order Status
// ===============================

function updateStatus(id, status) {

    const order = orders.find(
        order => order.id === id
    );

    if (order) {

        order.status = status;

        saveData();
        renderOrders();

    }

}

// ===============================
// Delete Customer Order
// ===============================

function deleteOrder(id) {

    if (!confirm("Delete this customer order?")) {
        return;
    }

    orders = orders.filter(
        order => order.id !== id
    );

    saveData();
    renderOrders();
    loadBillOrders();
}

function resetOrderForm() {

    document.getElementById("orderForm")
        .reset();

    document.getElementById("orderId")
        .value = "";

    cart = [];

    renderCart();

}

// ===============================
// Billing Management
// ===============================

function loadBillOrders() {

    const select = document.getElementById(
        "billOrder"
    );

    select.innerHTML = `
        <option value="">Select Order</option>
    `;

    orders.forEach(order => {

        const option = document.createElement("option");

        option.value = order.id;

        option.textContent =
            "Order #" + order.id +
            " - " + order.customer +
            (order.paid ? " (Paid)" : "");

        select.appendChild(option);

    });

    document.getElementById("billPreview")
        .innerHTML = "";

}

// ===============================
// Generate Customer Bill
// ===============================

function generateBill() {

    const id = Number(
        document.getElementById("billOrder").value
    );

    const order = orders.find(
        order => order.id === id
    );

    const preview = document.getElementById(
        "billPreview"
    );

    if (!order) {

        preview.innerHTML = "";
        return;

    }

    let taxRate = Number(
        document.getElementById("taxRate").value
    );

    taxRate = Math.min(100, Math.max(0, taxRate || 0));

    // Keep the original tax rate for paid bills

    if (order.paid) {

        taxRate = order.taxRate;

        document.getElementById("taxRate")
            .value = taxRate;

    }

    const tax = order.total * taxRate / 100;

    const grandTotal = order.total + tax;

    preview.innerHTML = `

        <div class="bill">

            <h2>
                ${escapeHTML(
                    restaurant.name || "My Restaurant"
                )}
            </h2>

            <p class="center">
                ${escapeHTML(restaurant.address || "")}
            </p>

            <p class="center">
                ${escapeHTML(restaurant.phone || "")}
            </p>

            <hr>

            <p><strong>Bill / Order ID:</strong>
                ${order.id}
            </p>

            <p><strong>Customer:</strong>
                ${escapeHTML(order.customer)}
            </p>

            <p><strong>Table:</strong>
                ${order.table}
            </p>

            <p><strong>Date:</strong>
                ${new Date(order.date)
                    .toLocaleDateString("en-IN")}
            </p>

            <div class="table-wrapper">

                <table>

                    <thead>
                        <tr>
                            <th>Item</th>
                            <th>Price</th>
                            <th>Qty</th>
                            <th>Total</th>
                        </tr>
                    </thead>

                    <tbody>

                        ${order.items.map(item => `

                            <tr>

                                <td>
                                    ${escapeHTML(item.name)}
                                </td>

                                <td>${money(item.price)}</td>

                                <td>${item.quantity}</td>

                                <td>
                                    ${money(
                                        item.price *
                                        item.quantity
                                    )}
                                </td>

                            </tr>

                        `).join("")}

                    </tbody>

                </table>

            </div>

            <p><strong>Subtotal:</strong>
                ${money(order.total)}
            </p>

            <p><strong>Tax (${taxRate}%):</strong>
                ${money(tax)}
            </p>

            <p class="bill-total">
                Grand Total: ${money(grandTotal)}
            </p>

            <p>
                <strong>Payment Status:</strong>
                ${order.paid ? "Paid" : "Unpaid"}
            </p>

            <hr>

            <p class="center">
                Thank you! Visit Again.
            </p>

        </div>

    `;

}

// ===============================
// Mark Bill as Paid
// ===============================

function markPaid() {

    const id = Number(
        document.getElementById("billOrder").value
    );

    const order = orders.find(
        order => order.id === id
    );

    if (!order) {

        alert("Please select an order.");
        return;

    }

    if (order.paid) {

        alert("This order is already paid.");
        return;

    }

    if (!confirm("Confirm payment for this order?")) {
        return;
    }

    let taxRate = Number(
        document.getElementById("taxRate").value
    );

    taxRate = Math.min(100, Math.max(0, taxRate || 0));

    order.taxRate = taxRate;

    order.paidAmount = Number(
        (order.total * (1 + taxRate / 100)).toFixed(2)
    );

    order.paid = true;

    order.status = "Completed";

    saveData();
    generateBill();
    renderOrders();

    alert("Payment recorded successfully!");

}

// ===============================
// Print Bill
// ===============================

function printBill() {

    const preview = document.getElementById(
        "billPreview"
    );

    if (!preview.querySelector(".bill")) {

        alert("Generate a bill first.");
        return;

    }

    window.print();

}

// ===============================
// Dashboard Statistics
// ===============================

function updateDashboard() {

    document.getElementById("totalMenu")
        .textContent = menuItems.length;

    document.getElementById("totalOrders")
        .textContent = orders.length;

    const pending = orders.filter(order =>
        order.status !== "Completed"
    ).length;

    document.getElementById("pendingOrders")
        .textContent = pending;

    const revenue = orders
        .filter(order => order.paid)
        .reduce((sum, order) =>
            sum + order.paidAmount, 0
        );

    document.getElementById("totalRevenue")
        .textContent = money(revenue);

    const recent = document.getElementById(
        "recentOrders"
    );

    const recentOrders = [...orders]
        .reverse()
        .slice(0, 5);

    recent.innerHTML = "";

    if (recentOrders.length === 0) {

        recent.innerHTML = `
            <tr>
                <td colspan="4">No orders available.</td>
            </tr>
        `;

        return;
    }

    recentOrders.forEach(order => {

        recent.innerHTML += `

            <tr>

                <td>${order.id}</td>

                <td>${escapeHTML(order.customer)}</td>

                <td>${money(order.total)}</td>

                <td>

                    <span class="status
                    ${order.status === "Completed"
                        ? "success" : ""}">

                        ${order.status}

                    </span>

                </td>

            </tr>

        `;

    });

}

// ===============================
// Initialize Application
// ===============================

displayRestaurant();
renderMenu();
renderOrders();
renderCart();
loadMenuOptions();
loadBillOrders();
updateDashboard();