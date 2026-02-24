// ===== Data =====
const menuItems = [
  { id: "momo", name: "Chicken Momo (10 pcs)", desc: "Steamed dumplings with house sauce.", price: 12.99, category: "starters", badge: "Popular" },
  { id: "veg-momo", name: "Veg Momo (10 pcs)", desc: "Cabbage, carrot, herbs, mild spice.", price: 11.49, category: "starters", badge: "Veg" },
  { id: "chowmein", name: "Spicy Chowmein", desc: "Stir-fried noodles, veggies, chili garlic.", price: 13.99, category: "mains", badge: "Spicy" },
  { id: "thukpa", name: "Thukpa Soup", desc: "Warm noodle soup with veggies & herbs.", price: 14.49, category: "mains", badge: "Cozy" },
  { id: "selroti", name: "Sel Roti", desc: "Lightly sweet, crispy ring bread.", price: 6.49, category: "dessert", badge: "Sweet" },
  { id: "lassi", name: "Mango Lassi", desc: "Creamy mango yogurt drink.", price: 4.99, category: "drinks", badge: "Cool" }
];

// ===== DOM =====
const menuGrid = document.getElementById("menuGrid");
const searchInput = document.getElementById("searchInput");
const categorySelect = document.getElementById("categorySelect");

const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const clearCartBtn = document.getElementById("clearCartBtn");
const checkoutBtn = document.getElementById("checkoutBtn");

const summaryItemsEl = document.getElementById("summaryItems");
const summarySubtotalEl = document.getElementById("summarySubtotal");
const summaryTaxEl = document.getElementById("summaryTax");
const summaryTotalEl = document.getElementById("summaryTotal");

const reserveForm = document.getElementById("reserveForm");
const reserveMsg = document.getElementById("reserveMsg");

const yearEl = document.getElementById("year");
const toast = document.getElementById("toast");

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
const addSpecialBtn = document.getElementById("addSpecialBtn");

// ===== State =====
let cart = loadCart(); // { [id]: qty }

// ===== Helpers =====
function money(n) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast._t);
  showToast._t = window.setTimeout(() => toast.classList.remove("show"), 1600);
}

function saveCart() {
  localStorage.setItem("saffron_cart", JSON.stringify(cart));
}

function loadCart() {
  try {
    const raw = localStorage.getItem("saffron_cart");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function getItemById(id) {
  return menuItems.find((x) => x.id === id);
}

function cartCount() {
  return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
}

function cartSubtotal() {
  return Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = getItemById(id);
    if (!item) return sum;
    return sum + item.price * qty;
  }, 0);
}

function renderMenu() {
  const q = (searchInput.value || "").trim().toLowerCase();
  const cat = categorySelect.value;

  const filtered = menuItems.filter((item) => {
    const matchesText =
      item.name.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q);
    const matchesCat = cat === "all" ? true : item.category === cat;
    return matchesText && matchesCat;
  });

  if (filtered.length === 0) {
    menuGrid.innerHTML = `<div class="card"><p class="muted">No items found. Try another search.</p></div>`;
    return;
  }

  menuGrid.innerHTML = filtered
    .map((item) => {
      return `
        <article class="card">
          <div class="card-top">
            <div>
              <h3>${escapeHtml(item.name)}</h3>
              <p>${escapeHtml(item.desc)}</p>
            </div>
            <span class="tag">${escapeHtml(item.badge)}</span>
          </div>
          <div class="card-actions">
            <strong>${money(item.price)}</strong>
            <button class="btn small primary" data-add="${item.id}">Add</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderCart() {
  const entries = Object.entries(cart).filter(([id, qty]) => qty > 0 && getItemById(id));

  cartCountEl.textContent = String(cartCount());

  if (entries.length === 0) {
    cartItemsEl.innerHTML = `
      <div class="card">
        <p class="muted">Your cart is empty. Add something from the menu 🙂</p>
      </div>
    `;
  } else {
    cartItemsEl.innerHTML = entries
      .map(([id, qty]) => {
        const item = getItemById(id);
        const line = item.price * qty;

        return `
          <div class="cart-item">
            <div class="cart-left">
              <div class="cart-title">${escapeHtml(item.name)}</div>
              <div class="muted">${money(item.price)} • <strong>${money(line)}</strong></div>
            </div>

            <div class="qty">
              <button aria-label="Decrease" data-dec="${id}">−</button>
              <strong>${qty}</strong>
              <button aria-label="Increase" data-inc="${id}">+</button>
              <button class="btn small" data-remove="${id}">Remove</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  const subtotal = cartSubtotal();
  const tax = subtotal * 0.07;
  const total = subtotal + tax;

  summaryItemsEl.textContent = String(cartCount());
  summarySubtotalEl.textContent = money(subtotal);
  summaryTaxEl.textContent = money(tax);
  summaryTotalEl.textContent = money(total);
}

function addToCart(id, qty = 1) {
  if (!getItemById(id)) return;
  cart[id] = (cart[id] || 0) + qty;
  saveCart();
  renderCart();
  showToast("Added to cart");
}

function decFromCart(id) {
  if (!cart[id]) return;
  cart[id] -= 1;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  delete cart[id];
  saveCart();
  renderCart();
  showToast("Removed");
}

function clearCart() {
  cart = {};
  saveCart();
  renderCart();
  showToast("Cart cleared");
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// ===== Events =====
document.addEventListener("click", (e) => {
  const addId = e.target?.dataset?.add;
  const incId = e.target?.dataset?.inc;
  const decId = e.target?.dataset?.dec;
  const removeId = e.target?.dataset?.remove;

  if (addId) addToCart(addId);
  if (incId) addToCart(incId);
  if (decId) decFromCart(decId);
  if (removeId) removeFromCart(removeId);
});

searchInput.addEventListener("input", renderMenu);
categorySelect.addEventListener("change", renderMenu);

clearCartBtn.addEventListener("click", clearCart);

checkoutBtn.addEventListener("click", () => {
  const items = cartCount();
  if (items === 0) {
    showToast("Cart is empty");
    return;
  }
  showToast("Demo checkout complete ✅");
  clearCart();
});

reserveForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const date = document.getElementById("date").value;
  const time = document.getElementById("time").value;
  const guests = Number(document.getElementById("guests").value);
  const notes = document.getElementById("notes").value.trim();

  // Simple validation
  if (!name || !phone || !date || !time || !guests || guests < 1) {
    reserveMsg.textContent = "Please fill all required fields correctly.";
    return;
  }

  reserveMsg.textContent = `✅ Reservation confirmed for ${name} — ${guests} guests on ${date} at ${time}.`;
  if (notes) reserveMsg.textContent += ` Notes: ${notes}`;

  reserveForm.reset();
  document.getElementById("guests").value = "2";
  showToast("Reservation saved (demo)");
});

// Mobile menu
menuBtn.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(isOpen));
});

// Close mobile menu when clicking a link
navLinks.addEventListener("click", (e) => {
  if (e.target.tagName === "A") {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }
});

// Hero special
addSpecialBtn.addEventListener("click", () => addToCart("momo", 1));

// Init
yearEl.textContent = String(new Date().getFullYear());
renderMenu();
renderCart();