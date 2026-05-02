// --- Initial Base Products Data ---
const fallbackProducts = [
    {
        id: 1,
        name: "Peacock Flower Pot",
        category: "Pots",
        originalPrice: 450,
        offerPrice: 200,
        image: "https://images.unsplash.com/photo-1518291472801-49666f7f3295?auto=format&fit=crop&w=400&q=80"
    },
    {
        id: 2,
        name: "Rainbow Sparklers (10 Pcs)",
        category: "Sparklers",
        originalPrice: 200,
        offerPrice: 90,
        image: "https://images.unsplash.com/photo-1549416878-b9ca3132d473?auto=format&fit=crop&w=400&q=80"
    },
    {
        id: 3,
        name: "Sky Rocket Assortment",
        category: "Rockets",
        originalPrice: 800,
        offerPrice: 399,
        image: "https://images.unsplash.com/photo-1533230832482-d4f933152620?auto=format&fit=crop&w=400&q=80"
    },
    {
        id: 4,
        name: "Family Gift Box (Mega Pack)",
        category: "Boxes",
        originalPrice: 3500,
        offerPrice: 1599,
        image: "https://images.unsplash.com/photo-1549416878-b132d473b18d?auto=format&fit=crop&w=400&q=80"
    }
];

// --- Application Global State ---
let products = JSON.parse(localStorage.getItem('crackers_products')) || fallbackProducts;
let cart = JSON.parse(localStorage.getItem('crackers_cart')) || [];

document.addEventListener("DOMContentLoaded", () => {
    // --- Initialize Data ---
    if (!localStorage.getItem('crackers_products')) {
        localStorage.setItem('crackers_products', JSON.stringify(fallbackProducts));
    }

    renderProducts();
    renderCart();
    renderAdminProducts();

    // --- Sidebar Cart Open / Close Controls ---
    const cartToggleBtn = document.getElementById("cart-toggle-btn");
    const closeCartBtn = document.getElementById("close-cart-btn");
    const cartSidebar = document.getElementById("cart-sidebar");
    const cartOverlay = document.getElementById("cart-overlay");

    cartToggleBtn.addEventListener("click", () => openCart());
    closeCartBtn.addEventListener("click", () => closeCart());
    cartOverlay.addEventListener("click", () => closeCart());

    function openCart() {
        cartSidebar.classList.add("open");
        cartOverlay.classList.add("show");
    }

    function closeCart() {
        cartSidebar.classList.remove("open");
        cartOverlay.classList.remove("show");
    }

    // --- Product Category Filters ---
    const filterButtons = document.querySelectorAll(".filter-btn");
    filterButtons.forEach(btn => {
        btn.addEventListener("click", (e) => {
            filterButtons.forEach(b => b.classList.remove("active"));
            e.target.classList.add("active");
            
            const selectedCategory = e.target.getAttribute("data-category");
            renderProducts(selectedCategory);
        });
    });

    // --- Admin Product Submission ---
    const addProductForm = document.getElementById("admin-add-product-form");
    if (addProductForm) {
        addProductForm.addEventListener("submit", (e) => {
            e.preventDefault();
            
            const newProduct = {
                id: Date.now(),
                name: document.getElementById("p-name").value,
                category: document.getElementById("p-category").value,
                originalPrice: parseInt(document.getElementById("p-price").value),
                offerPrice: parseInt(document.getElementById("p-discount").value),
                image: document.getElementById("p-image").value
            };

            products.push(newProduct);
            localStorage.setItem('crackers_products', JSON.stringify(products));

            renderProducts();
            renderAdminProducts();
            addProductForm.reset();
            alert("New cracker product added successfully!");
        });
    }

    // --- WhatsApp Order Submission ---
    const checkoutForm = document.getElementById("checkout-form");
    if (checkoutForm) {
        checkoutForm.addEventListener("submit", (e) => {
            e.preventDefault();
            if (cart.length === 0) {
                alert("Your shopping cart is empty!");
                return;
            }

            const name = document.getElementById("cust-name").value;
            const phone = document.getElementById("cust-phone").value;
            const address = document.getElementById("cust-address").value;

            // Prepare dynamic message
            let messageText = `🎆 New Crackers Order! 🎆\n\n`;
            messageText += `🙋‍♂️ *Customer Name:* ${name}\n`;
            messageText += `📞 *WhatsApp Number:* ${phone}\n`;
            messageText += `🏡 *Address:* ${address}\n\n`;
            messageText += `📦 *Ordered Fireworks:* \n`;

            let overallTotal = 0;
            cart.forEach((item, index) => {
                messageText += `${index + 1}. ${item.name} - ₹${item.offerPrice}\n`;
                overallTotal += item.offerPrice;
            });

            messageText += `\n💵 *Grand Total amount:* ₹${overallTotal}\n`;
            messageText += `\nPlease confirm and share payment details for home delivery.`;

            // Replace with your real business WhatsApp number (including country code)
            const adminPhoneNumber = "91XXXXXXXXXX"; 

            // Redirect directly to WhatsApp
            const finalWAUrl = `https://wa.me/${adminPhoneNumber}?text=${encodeURIComponent(messageText)}`;
            window.open(finalWAUrl, '_blank');
        });
    }
});

// --- Utility Display Functions ---

// 1. Render Product Cards (Client Store)
function renderProducts(categoryFilter = "all") {
    const listContainer = document.getElementById("product-list");
    if (!listContainer) return;
    listContainer.innerHTML = "";

    const filtered = products.filter(p => categoryFilter === "all" || p.category === categoryFilter);

    if (filtered.length === 0) {
        listContainer.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #6b7280;">No products match this category yet.</p>`;
        return;
    }

    filtered.forEach(item => {
        const productCard = document.createElement("div");
        productCard.className = "product-card";
        productCard.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="product-image" onerror="this.src='https://via.placeholder.com/400x250?text=Crackers+Image'">
            <div class="card-details">
                <span class="p-meta">${item.category}</span>
                <h3>${item.name}</h3>
                <div class="price-row">
                    <span class="discounted">₹${item.offerPrice}</span>
                    <span class="original">₹${item.originalPrice}</span>
                </div>
                <button onclick="addToCart(${item.id})" class="btn btn-red">Add To Cart</button>
            </div>
        `;
        listContainer.appendChild(productCard);
    });
}

// 2. Add to Cart Handling
function addToCart(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    cart.push(product);
    localStorage.setItem('crackers_cart', JSON.stringify(cart));
    renderCart();

    // Visual feedback for users
    alert(`${product.name} has been added to your shopping cart!`);
}

// 3. Delete from Cart Handling
function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('crackers_cart', JSON.stringify(cart));
    renderCart();
}

// 4. Update the Slider Sidebar Cart
function renderCart() {
    const itemsContainer = document.getElementById("cart-items-container");
    const cartCountSpan = document.getElementById("cart-count");
    const cartTotalSpan = document.getElementById("cart-total-price");

    if (!itemsContainer) return;

    cartCountSpan.innerText = cart.length;

    if (cart.length === 0) {
        itemsContainer.innerHTML = `<p class="empty-cart-msg">Your cart is currently empty.</p>`;
        cartTotalSpan.innerText = "₹0";
        return;
    }

    itemsContainer.innerHTML = "";
    let subtotal = 0;

    cart.forEach((item, index) => {
        subtotal += item.offerPrice;
        const itemRow = document.createElement("div");
        itemRow.className = "cart-item";
        itemRow.innerHTML = `
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p>₹${item.offerPrice}</p>
            </div>
            <button onclick="removeFromCart(${index})" class="item-remove">&times;</button>
        `;
        itemsContainer.appendChild(itemRow);
    });

    cartTotalSpan.innerText = `₹${subtotal}`;
}

// 5. Build Admin Products List Table
function renderAdminProducts() {
    const adminRowsContainer = document.getElementById("admin-product-rows");
    if (!adminRowsContainer) return;
    adminRowsContainer.innerHTML = "";

    products.forEach(item => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>${item.name}</strong></td>
            <td>${item.category}</td>
            <td>₹${item.offerPrice}</td>
            <td>
                <button onclick="adminDeleteProduct(${item.id})" class="delete-action-btn">Remove</button>
            </td>
        `;
        adminRowsContainer.appendChild(tr);
    });
}

// 6. Delete From Admin Panel Inventory
function adminDeleteProduct(id) {
    if (!confirm("Are you certain you want to remove this cracker item from the live inventory?")) return;
    
    products = products.filter(p => p.id !== id);
    localStorage.setItem('crackers_products', JSON.stringify(products));
    
    // Also clear matches from user's shopping cart
    cart = cart.filter(item => item.id !== id);
    localStorage.setItem('crackers_cart', JSON.stringify(cart));

    renderProducts();
    renderCart();
    renderAdminProducts();
}