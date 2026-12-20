
/* =====================================================
   SMART RESTAURANT SYSTEM
   ONE JAVASCRIPT FILE FOR ALL SEVEN PAGES
===================================================== */


/* =====================================================
   1. COMMON FUNCTIONS
===================================================== */

const CART_KEY = "restaurantCart";
const ORDER_KEY = "restaurantCurrentOrder";

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCounter();
}

function updateCartCounter() {
    const cartLinks = document.querySelectorAll(".nav-cart-border");

    const total = getCart().reduce(
        (sum, item) => sum + Number(item.quantity || 0), 0
    );

    cartLinks.forEach(link => {
        let counter = link.querySelector(".cart-count");

        if (!counter) {
            counter = document.createElement("span");
            counter.className = "cart-count";
            link.appendChild(counter);
        }

        counter.textContent = total;
        counter.style.cssText =
            "display:inline-flex;align-items:center;justify-content:center;" +
            "min-width:20px;height:20px;padding:2px 5px;border-radius:50%;" +
            "background:#f5c542;color:#171717;font-size:11px;font-weight:bold;";
    });
}

function showMessage(message) {
    let box = document.querySelector(".js-message-box");

    if (!box) {
        box = document.createElement("div");
        box.className = "js-message-box";
        box.style.cssText =
            "position:fixed;bottom:25px;right:25px;z-index:9999;" +
            "background:#f5c542;color:#171717;padding:13px 20px;" +
            "border-radius:8px;font-weight:bold;box-shadow:0 4px 15px #0008;";
        document.body.appendChild(box);
    }

    box.textContent = message;
    box.style.display = "block";

    clearTimeout(box.hideTimer);

    box.hideTimer = setTimeout(() => {
        box.style.display = "none";
    }, 2500);
}

function addToCart(dish) {
    const cart = getCart();

    const existing = cart.find(
        item => item.name.toLowerCase() === dish.name.toLowerCase()
    );

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            name: dish.name,
            price: dish.price,
            image: dish.image || "",
            quantity: 1
        });
    }

    saveCart(cart);
    showMessage(dish.name + " added to cart!");
}

function getDishDetails(card) {
    const name = card.querySelector(".dish-name-border h3")?.textContent.trim();
    const priceText = card.querySelector(".dish-price-border p")?.textContent || "";
    const image = card.querySelector(".dish-image-border img")?.getAttribute("src") || "";
    const availability = card.querySelector(".dish-availability-border h5")?.textContent.trim().toLowerCase();

    const price = Number(priceText.replace(/[^\d.]/g, ""));

    if (!name || !Number.isFinite(price) || price <= 0) {
        showMessage("Dish information is incorrect.");
        return null;
    }

    if (availability && availability.includes("unavailable")) {
        showMessage("This dish is currently unavailable.");
        return null;
    }

    return { name, price, image };
}


/* =====================================================
   2. COMMON NAVIGATION
===================================================== */

// Mobile menu toggle, if the HTML has a menu-toggle button.

const menuToggle = document.querySelector(".menu-toggle");
const navbar = document.querySelector(".navbar");

if (menuToggle && navbar) {
    menuToggle.addEventListener("click", () => {
        navbar.classList.toggle("active");
    });

    navbar.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navbar.classList.remove("active");
        });
    });
}

// Smooth scrolling for links pointing to sections on the same page.

document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
        const target = document.querySelector(link.getAttribute("href"));

        if (target) {
            event.preventDefault();
            target.scrollIntoView({ behavior: "smooth" });
        }
    });
});

// Scroll-to-top button.

const scrollTopButton = document.createElement("button");

scrollTopButton.type = "button";
scrollTopButton.textContent = "↑";
scrollTopButton.setAttribute("aria-label", "Scroll to top");

scrollTopButton.style.cssText =
    "display:none;position:fixed;bottom:25px;left:25px;z-index:999;" +
    "width:42px;height:42px;border:0;border-radius:50%;" +
    "background:#f5c542;color:#171717;font-size:23px;cursor:pointer;";

document.body.appendChild(scrollTopButton);

window.addEventListener("scroll", () => {
    scrollTopButton.style.display = window.scrollY > 300 ? "block" : "none";
});

scrollTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});


/* =====================================================
   3. HOMEPAGE: index.html
===================================================== */

const homepageDishes = document.querySelectorAll(
    ".featured-section .dish-pizza, .featured-section .dish-burger, .featured-section .dish-pasta"
);


homepageDishes.forEach(card => {
    const button = card.querySelector(".cart-button-border button");

    // Menu page: Add dish to cart only through its button.
    if (button) {
        button.addEventListener("click", () => {
            const dish = getDishDetails(card);
            if (dish) addToCart(dish);
        });
    }

    // Homepage: Clicking a popular dish opens its menu section.
    else if (document.querySelector(".featured-section")) {
        card.style.cursor = "pointer";

        card.addEventListener("click", () => {
            if (card.classList.contains("dish-pizza")) {
                window.location.href = "menu.html#pizza";
            } 
            else if (card.classList.contains("dish-burger")) {
                window.location.href = "menu.html#burger";
            } 
            else if (card.classList.contains("dish-pasta")) {
                window.location.href = "menu.html#pasta";
            }
        });
    }
});


// Order Now button.

const orderNowLink = document.querySelector(".hero-button-border a");

if (orderNowLink) {
    orderNowLink.addEventListener("click", event => {
        const destination = orderNowLink.getAttribute("href");

        if (!destination || destination === "#") {
            event.preventDefault();
            window.location.href = "menu.html";
        }
    });
}


/* =====================================================
   4. MENU PAGE: menu.html
===================================================== */

const foodSearch = document.querySelector("#food-search");
const foodCards = document.querySelectorAll(
    ".food-items-section article"
);
const categoryButtons = document.querySelectorAll(
    ".food-category-section button"
);
const noResults = document.querySelector(".no-results-border");

let selectedCategory = "all";

function filterFood() {
    const searchText = foodSearch
        ? foodSearch.value.trim().toLowerCase()
        : "";

    let visibleCount = 0;

    foodCards.forEach(card => {
        const name = card.querySelector(".dish-name-border h3")
            ?.textContent.toLowerCase() || "";

        const description = card.querySelector(".dish-description-border p")
            ?.textContent.toLowerCase() || "";

        const category = (
            card.dataset.category || ""
        ).toLowerCase();

        const matchesSearch =
            name.includes(searchText) || description.includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            category === selectedCategory;

        const visible = matchesSearch && matchesCategory;

        card.style.display = visible ? "" : "none";

        if (visible) visibleCount++;
    });

    if (noResults) {
        noResults.style.display = visibleCount === 0 ? "block" : "none";
    }
}

if (foodSearch) {
    foodSearch.addEventListener("input", filterFood);
}

categoryButtons.forEach(button => {
    button.addEventListener("click", () => {
        selectedCategory = button.textContent.trim().toLowerCase();

        if (selectedCategory === "all") {
            selectedCategory = "all";
        }

        categoryButtons.forEach(item => {
            item.style.backgroundColor = "";
            item.style.color = "";
        });

        button.style.backgroundColor = "#f5c542";
        button.style.color = "#171717";

        filterFood();
    });
});

// Search button.

const searchButton = document.querySelector(
    ".food-search-button button"
);

if (searchButton) {
    searchButton.addEventListener("click", filterFood);
}

// Add all menu dishes to cart.

foodCards.forEach(card => {
    const button = card.querySelector(".cart-button-border button");

    if (!button) return;

    button.addEventListener("click", () => {
        const dish = getDishDetails(card);
        if (dish) addToCart(dish);
    });
});


/* =====================================================
   5. CART PAGE: cart.html
===================================================== */



const cartContainer = document.querySelector(".cart-item-container");

function updateCartPage() {
    if (!cartContainer) return;

    const cart = getCart();

    // Display all cart items dynamically.
    cartContainer.innerHTML = "";

    cart.forEach(item => {
        const card = document.createElement("article");

        const slug = item.name.toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

        card.className = "dish-" + slug;

        card.innerHTML = `
            <div class="dish-image-border">
                <img src="${item.image}" alt="${item.name}" width="100">
            </div>

            <div class="dish-name-border">
                <h3>${item.name}</h3>
            </div>

            <div class="dish-price-border">
                <p>₹${item.price}</p>
            </div>

            <div class="quantity-control-border">
                <div class="reduce-quantity">
                    <button type="button">-</button>
                </div>

                <div class="quantity-border">
                    <span>${item.quantity}</span>
                </div>

                <div class="increase-quantity">
                    <button type="button">+</button>
                </div>
            </div>

            <div class="item-total-border">
                <p>₹${item.price * item.quantity}</p>
            </div>

            <div class="item-remove-border">
                <button type="button" aria-label="Remove item">
                    <img src="../static/images/delete.png"
                         alt="Remove button" width="20">
                </button>
            </div>
        `;

        cartContainer.appendChild(card);
    });

    // Calculate order summary.
    const subtotal = cart.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.quantity), 0
    );

    const gst = Math.round(subtotal * 0.05);
    const total = subtotal + gst;

    const subtotalElement = document.querySelector(".subtotal-border p");
    const gstElement = document.querySelector(".gst-border p");
    const totalElement = document.querySelector(".total-summary-border p");

    if (subtotalElement) subtotalElement.textContent = "₹" + subtotal;
    if (gstElement) gstElement.textContent = "₹" + gst;
    if (totalElement) totalElement.textContent = "₹" + total;

    // Empty cart message.
    if (cart.length === 0) {
        cartContainer.innerHTML = "<p>Your cart is empty.</p>";
    }
}


// Handle quantity and remove buttons.

if (cartContainer) {
    cartContainer.addEventListener("click", event => {
        const button = event.target.closest("button");
        if (!button) return;

        const card = button.closest("article");
        if (!card) return;

        const name = card.querySelector(".dish-name-border h3")
            ?.textContent.trim();

        if (!name) return;

        const cart = getCart();

        const item = cart.find(
            entry => entry.name.toLowerCase() === name.toLowerCase()
        );

        if (!item) return;

        // Increase quantity.
        if (button.closest(".increase-quantity")) {
            item.quantity++;
        }

        // Decrease quantity.
        else if (button.closest(".reduce-quantity")) {
            item.quantity--;

            if (item.quantity <= 0) {
                const updated = cart.filter(
                    entry => entry.name.toLowerCase() !== name.toLowerCase()
                );

                saveCart(updated);
                updateCartPage();
                return;
            }
        }

        // Remove item.
        else if (button.closest(".item-remove-border")) {
            const updated = cart.filter(
                entry => entry.name.toLowerCase() !== name.toLowerCase()
            );

            saveCart(updated);
            updateCartPage();
            showMessage("Item removed from cart.");
            return;
        }

        else {
            return;
        }

        saveCart(cart);
        updateCartPage();
    });
}


// Checkout button.

const checkoutButton = document.querySelector("#checkout-button");

if (checkoutButton) {
    checkoutButton.addEventListener("click", () => {
        const cart = getCart();

        if (cart.length === 0) {
            showMessage("Your cart is empty.");
            return;
        }

        const subtotal = cart.reduce(
            (sum, item) => sum + item.price * item.quantity, 0
        );

        const gst = Math.round(subtotal * 0.05);

        const order = {
            id: "SR" + Date.now().toString().slice(-7),
            items: cart,
            total: subtotal + gst,
            status: "Received",
            createdAt: new Date().toISOString()
        };

        // Save the latest order for the tracking page.
        localStorage.setItem(ORDER_KEY, JSON.stringify(order));

        // Save all orders for the owner dashboard.
        const ORDERS_KEY = "restaurantOrders";

        let allOrders = [];

        try {
            allOrders = JSON.parse(
                localStorage.getItem(ORDERS_KEY)
            ) || [];
        } catch {
             allOrders = [];
        }

        allOrders.push(order);

        localStorage.setItem(
           ORDERS_KEY,
            JSON.stringify(allOrders)
        );

        localStorage.removeItem(CART_KEY);
        window.location.href = "tracking.html";
    });
}


/* =====================================================
   6. ABOUT PAGE: about.html
===================================================== */

// Smooth section navigation is already handled above.
// Keep this section ready for future About page interactions.

if (document.querySelector(".about-section")) {
    console.log("About page loaded.");
}


/* =====================================================
   7. LOGIN PAGE: login.html
===================================================== */


// Temporary demo owner credentials.
const OWNER_ID = "owner@smartrestaurant.com";
const OWNER_PASSWORD = "Owner@123";

// Show or hide password.
const passwordInput = document.querySelector(
    'input[type="password"], #password'
);

const passwordToggle = document.querySelector(
    ".password-toggle, .show-password, .hide-password"
);

if (passwordInput && passwordToggle) {
    passwordToggle.addEventListener("click", () => {
        const hidden = passwordInput.type === "password";

        passwordInput.type = hidden ? "text" : "password";
    });
}

// Validate owner login.
const loginForm = document.querySelector("form");

if (loginForm && passwordInput) {
    loginForm.addEventListener("submit", event => {
        event.preventDefault();

        const usernameInput = loginForm.querySelector(
            'input[type="email"], input[type="text"], #email, #username'
        );

        if (!usernameInput || !usernameInput.value.trim() ||
            !passwordInput.value.trim()) {
            showMessage("Please enter your Owner ID and Password.");
            return;
        }

        const enteredID = usernameInput.value.trim().toLowerCase();
        const enteredPassword = passwordInput.value;

        if (
            enteredID === OWNER_ID.toLowerCase() &&
            enteredPassword === OWNER_PASSWORD
        ) {
            showMessage("Login successful!");

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 700);
        } else {
            showMessage("Incorrect Owner ID or Password.");
            passwordInput.value = "";
        }
    });
}




/* =====================================================
   8. OWNER DASHBOARD: dashboard.html
===================================================== */

const dashboardSidebar = document.querySelector(".sidebar-border");
const dashboardMenuButton = document.querySelector(".menu-icon-border");

// Sidebar open / close.
if (dashboardSidebar && dashboardMenuButton) {
    dashboardMenuButton.style.cursor = "pointer";

    dashboardMenuButton.addEventListener("click", () => {
        dashboardSidebar.classList.toggle("sidebar-open");
    });
}

// Dashboard data.
function updateOwnerDashboard() {
    if (!dashboardSidebar) return;

    let orders = [];

    try {
        orders = JSON.parse(
            localStorage.getItem("restaurantOrders")
        ) || [];
    } catch {
        orders = [];
    }

    const today = new Date().toDateString();

    // Today's orders.
    const todaysOrders = orders.filter(order => {
        const date = new Date(order.createdAt);
        return !Number.isNaN(date.getTime()) &&
            date.toDateString() === today;
    });

    // Calculate statistics.
    const totalOrders = orders.length;

    const pendingOrders = orders.filter(order =>
        order.status !== "Completed"
    ).length;

    const completedOrders = orders.filter(order =>
        order.status === "Completed"
    ).length;

    const todaysSales = todaysOrders.reduce(
        (sum, order) => sum + Number(order.total || 0), 0
    );

    // Update dashboard cards.
    document.querySelector("#total-orders-count").textContent =
        totalOrders;

    document.querySelector("#today-sales-amount").textContent =
        "₹" + todaysSales;

    document.querySelector("#pending-orders-count").textContent =
        pendingOrders;

    document.querySelector("#completed-orders-count").textContent =
        completedOrders;

    // Update recent orders table.
    const tableBody = document.querySelector(
        "#dashboard-orders-body"
    );

    if (tableBody) {
        tableBody.innerHTML = "";

        const recentOrders = [...orders].reverse().slice(0, 5);

        recentOrders.forEach(order => {
            const row = document.createElement("tr");

            const items = (order.items || [])
                .map(item => item.name)
                .join(", ");

            const values = [
                "#" + order.id,
                "Guest",
                items || "No items",
                "₹" + order.total,
                order.status || "Received"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            const actionCell = document.createElement("td");
            const viewButton = document.createElement("button");

            viewButton.type = "button";
            viewButton.style.background = "transparent";
            viewButton.style.border = "none";
            viewButton.style.color = "#f4bd43";
            viewButton.style.display = "inline-flex";
            viewButton.style.alignItems = "center";
            viewButton.style.gap = "5px";
            viewButton.style.fontSize = "12px";
            viewButton.style.cursor = "pointer";

            const eyeIcon = document.createElement("img");
            eyeIcon.src = "../static/images/view.png";
            eyeIcon.alt = "View";
            eyeIcon.width = 17;

            viewButton.append(eyeIcon, document.createTextNode("View"));

            viewButton.addEventListener("click", () => {
                showMessage(
                    "Order #" + order.id +
                    " | " + items +
                    " | Total: ₹" + order.total
                );
            });

            actionCell.appendChild(viewButton);
            row.appendChild(actionCell);
            tableBody.appendChild(row);
        });
    }

    // Update notifications.
    const notificationList = document.querySelector(
        "#dashboard-notifications-list"
    );

    if (notificationList) {
        notificationList.innerHTML = "";

        const recentNotifications = [...orders].reverse().slice(0, 4);

        recentNotifications.forEach(order => {
            const notification = document.createElement("div");
            notification.className = "dashboard-notification-item";

            const dot = document.createElement("img");
            dot.src = "../static/images/circle.png";
            dot.alt = "Notification";

            const details = document.createElement("div");
            details.className = "notification-details";

            const heading = document.createElement("h5");
            heading.textContent = "Order";

            const orderId = document.createElement("p");
            orderId.textContent = "#" + order.id;

            const time = document.createElement("h6");
            time.textContent = "Recent";

            const status = document.createElement("h5");
            status.className = "notification-status";
            status.textContent = order.status || "Received";

            details.append(heading, orderId, time);
            notification.append(dot, details, status);

            notificationList.appendChild(notification);
        });
    }
}
// Quick actions.
document.querySelectorAll(
    ".quick-actions-border button"
).forEach(button => {
    button.addEventListener("click", () => {
        const text = button.textContent.toLowerCase();

        if (text.includes("menu")) {
            showMessage("Menu management will be connected next.");
        } else if (text.includes("table")) {
            showMessage("Table management will be connected next.");
        } else if (text.includes("review")) {
            showMessage("Review management will be connected next.");
        }
    });
});



/* =====================================================
   9. TRACKING PAGE: tracking.html
===================================================== */

const trackingSection = document.querySelector(".order-progress-section");

function updateTrackingPage() {
    if (!trackingSection) return;

    let order;

    try {
        order = JSON.parse(localStorage.getItem(ORDER_KEY));
    } catch {
        order = null;
    }

    if (!order) return;

    // Update order information.
    const orderId = document.querySelector(".order-id-border p");
    const orderDate = document.querySelector(".order-date-border p");
    const orderTotal = document.querySelector(".order-total-border p");

    if (orderId) {
        orderId.textContent = "#" + order.id;
    }

    if (orderDate && order.createdAt) {
        const date = new Date(order.createdAt);

        if (!Number.isNaN(date.getTime())) {
            orderDate.textContent = date.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }).toUpperCase();
        }
    }

    if (orderTotal) {
        orderTotal.textContent = "₹" + order.total;
    }

    // Update order progress.
    const stages = [
        "Received",
        "Accepted",
        "Preparing",
        "Ready",
        "Served",
        "Completed"
    ];

    const stageElements = [
        ".received-border",
        ".accepted-border",
        ".preparing-border",
        ".ready-border",
        ".served-border",
        ".completed-border"
    ];

    const currentIndex = stages.indexOf(order.status);

    stageElements.forEach((selector, index) => {
        const element = trackingSection.querySelector(selector);

        if (!element) return;

        element.classList.remove("completed", "active");

        if (index < currentIndex) {
            element.classList.add("completed");
        } else if (index === currentIndex) {
            element.classList.add("active");
        }
    });

    // Display all ordered food items dynamically.
    const summary = document.querySelector(".items-section");

    if (summary && Array.isArray(order.items)) {
        summary.innerHTML = "";

        order.items.forEach(item => {
            const card = document.createElement("article");

            const slug = item.name.toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "");

            card.className = "dish-" + slug;

            const image = document.createElement("img");
            image.src = item.image || "";
            image.alt = item.name;
            image.width = 100;

            const imageContainer = document.createElement("div");
            imageContainer.className = "dish-image-border";
            imageContainer.appendChild(image);

            const nameContainer = document.createElement("div");
            nameContainer.className = "dish-name-border";

            const nameHeading = document.createElement("h3");
            nameHeading.textContent = item.name;
            nameContainer.appendChild(nameHeading);

            const priceContainer = document.createElement("div");
            priceContainer.className = "dish-price-border";

            const priceText = document.createElement("p");
            priceText.textContent = "₹" + item.price;
            priceContainer.appendChild(priceText);

            const quantityContainer = document.createElement("div");
            quantityContainer.className = "dish-quantity-border";

            const quantityText = document.createElement("p");
            quantityText.textContent = "Quantity: ";

            const quantity = document.createElement("span");
            quantity.textContent = item.quantity;

            quantityText.appendChild(quantity);
            quantityContainer.appendChild(quantityText);

            card.append(
                imageContainer,
                nameContainer,
                priceContainer,
                quantityContainer
            );

            summary.appendChild(card);
        });
    }
}



/* =====================================================
   10. START WEBSITE FUNCTIONS
===================================================== */

updateCartCounter();
updateCartPage();
updateTrackingPage();
updateOwnerDashboard();

console.log("Smart Restaurant System JavaScript loaded successfully!");
