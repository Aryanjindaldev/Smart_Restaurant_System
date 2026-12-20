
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
    ".dish-pizza, .dish-burger, .dish-pasta"
);

homepageDishes.forEach(card => {
    const button = card.querySelector(".cart-button-border button");

    if (!button) return;

    button.addEventListener("click", () => {
        const dish = getDishDetails(card);
        if (dish) addToCart(dish);
    });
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

    // Match existing cart cards by dish name.
    const existingCards = cartContainer.querySelectorAll("article");

    existingCards.forEach(card => {
        const name = card.querySelector(".dish-name-border h3")
            ?.textContent.trim();

        const item = cart.find(
            entry => entry.name.toLowerCase() === (name || "").toLowerCase()
        );

        if (!item) {
            card.style.display = "none";
            return;
        }

        card.style.display = "";

        const quantity = card.querySelector(
            ".quantity-value, .quantity-border span, .dish-quantity-border span"
        );

        if (quantity) quantity.textContent = item.quantity;

        const itemTotal = card.querySelector(
            ".item-total, .dish-total-border p"
        );

        if (itemTotal) {
            itemTotal.textContent = "₹" + item.price * item.quantity;
        }
    });

    // Update totals using the labels or common IDs when present.
    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const gst = Math.round(subtotal * 0.05);
    const total = subtotal + gst;

    const subtotalElement = document.querySelector(
        "#subtotal, .subtotal-amount"
    );

    const gstElement = document.querySelector("#gst, .gst-amount");

    const totalElement = document.querySelector(
        "#total, .total-amount"
    );

    if (subtotalElement) subtotalElement.textContent = "₹" + subtotal;
    if (gstElement) gstElement.textContent = "₹" + gst;
    if (totalElement) totalElement.textContent = "₹" + total;
}

// Handle quantity and remove buttons when their labels are +, -, or Remove.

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

        const action = button.textContent.trim().toLowerCase();

        if (action === "+" || action === "add") {
            item.quantity++;
        } else if (action === "-" || action === "−") {
            item.quantity--;

            if (item.quantity <= 0) {
                const updated = cart.filter(
                    entry => entry.name.toLowerCase() !== name.toLowerCase()
                );
                saveCart(updated);
                updateCartPage();
                return;
            }
        } else if (
            action.includes("remove") ||
            button.classList.contains("remove-item")
        ) {
            const updated = cart.filter(
                entry => entry.name.toLowerCase() !== name.toLowerCase()
            );
            saveCart(updated);
            updateCartPage();
            showMessage("Item removed from cart.");
            return;
        } else {
            return;
        }

        saveCart(cart);
        updateCartPage();
    });
}

// Checkout button: create a demo order and open tracking page.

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
            createdAt: new Date().toLocaleString()
        };

        localStorage.setItem(ORDER_KEY, JSON.stringify(order));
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

// Show or hide password when a suitable toggle exists.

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

        if (passwordToggle.tagName === "BUTTON") {
            passwordToggle.textContent = hidden ? "Hide" : "Show";
        }
    });
}

// Basic front-end form validation only.
// Flask must perform real authentication.

const loginForm = document.querySelector("form");

if (loginForm && document.querySelector('input[type="password"]')) {
    loginForm.addEventListener("submit", event => {
        const inputs = loginForm.querySelectorAll("input");

        let valid = true;

        inputs.forEach(input => {
            if (
                input.type !== "checkbox" &&
                input.type !== "submit" &&
                !input.value.trim()
            ) {
                input.style.borderColor = "#ff5555";
                valid = false;
            } else {
                input.style.borderColor = "";
            }
        });

        if (!valid) {
            event.preventDefault();
            showMessage("Please fill in all required fields.");
            return;
        }

        // Do not pretend that this is secure authentication.
        // Connect this form to Flask before using it for a real owner login.
    });
}


/* =====================================================
   8. OWNER DASHBOARD: dashboard.html
===================================================== */

// Sidebar menu toggle, if a toggle button is present.

const dashboardSidebar = document.querySelector(".sidebar-border");
const dashboardMenuButton = document.querySelector(".menu-icon-border");

if (dashboardSidebar && dashboardMenuButton) {
    dashboardMenuButton.addEventListener("click", () => {
        dashboardSidebar.classList.toggle("sidebar-open");
    });
}

// Search/filter dashboard table rows if a search input exists.

const dashboardSearch = document.querySelector(
    "#order-search, .order-search"
);

const orderRows = document.querySelectorAll(
    ".order-table-border tbody tr"
);

if (dashboardSearch) {
    dashboardSearch.addEventListener("input", () => {
        const query = dashboardSearch.value.toLowerCase();

        orderRows.forEach(row => {
            row.style.display = row.textContent.toLowerCase().includes(query)
                ? ""
                : "none";
        });
    });
}

// Quick-action buttons navigate to matching dashboard sections/pages.

document.querySelectorAll(".quick-actions-border button").forEach(button => {
    button.addEventListener("click", () => {
        const text = button.textContent.toLowerCase();

        if (text.includes("menu")) {
            showMessage("Menu management will be connected to Flask.");
        } else if (text.includes("table")) {
            showMessage("Table management will be connected to Flask.");
        } else if (text.includes("review")) {
            showMessage("Reviews will be connected to the database.");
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

    const orderId = document.querySelector(".order-id-border p");
    const orderTotal = document.querySelector(".order-total-border p");

    if (orderId) orderId.textContent = "#" + order.id;
    if (orderTotal) orderTotal.textContent = "₹" + order.total;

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

    // Update the tracking page's displayed items when possible.
    const summary = document.querySelector(".items-section");

    if (summary && order.items) {
        summary.querySelectorAll("article").forEach(card => {
            const name = card.querySelector(".dish-name-border h3")
                ?.textContent.trim();

            const item = order.items.find(
                entry => entry.name.toLowerCase() === (name || "").toLowerCase()
            );

            if (!item) {
                card.style.display = "none";
                return;
            }

            card.style.display = "";

            const quantity = card.querySelector(
                ".dish-quantity-border span, .dish-quantiy-border span"
            );

            if (quantity) quantity.textContent = item.quantity;
        });
    }
}


/* =====================================================
   10. START WEBSITE FUNCTIONS
===================================================== */

updateCartCounter();
updateCartPage();
updateTrackingPage();

console.log("Smart Restaurant System JavaScript loaded successfully!");
