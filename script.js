/* global bootstrap */
const CART_KEY = "qualityBakeryCart";
const THEME_KEY = "qualityBakeryTheme";
const USERS_KEY = "qualityBakeryUsers";
const LOGGED_IN_USER_KEY = "qualityBakeryLoggedInUser";
let allProducts = [];
let activeCategory = "all";
let searchTerm = "";

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function updateCartCounter() {
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  $("#cartCount").text(count);
}

function showToast(message) {
  const toastEl = document.getElementById("liveToast");
  if (!toastEl) return;
  $("#toastMessage").text(message);
  const toast = new bootstrap.Toast(toastEl);
  toast.show();
}

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getLoggedInUser() {
  return JSON.parse(localStorage.getItem(LOGGED_IN_USER_KEY)) || null;
}

function setLoggedInUser(user) {
  localStorage.setItem(LOGGED_IN_USER_KEY, JSON.stringify(user));
}

function logout() {
  localStorage.removeItem(LOGGED_IN_USER_KEY);
  showToast("Logged out successfully");
  location.reload();
}

function formatPrice(price) {
  return `Rs. ${Number(price).toFixed(2)}`;
}

function addToCart(productId) {
  const product = allProducts.find((item) => item.id === productId);
  if (!product) return;

  const cart = getCart();
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  saveCart(cart);
  updateCartCounter();
  renderOrderItems();
  showToast(`${product.name} added to cart`);
}

function removeFromCart(productId) {
  const cart = getCart().filter((item) => item.id !== productId);
  saveCart(cart);
  updateCartCounter();
  renderOrderItems();
}

function setQuantity(productId, quantity) {
  const safeQuantity = Number(quantity);
  const cart = getCart();
  const target = cart.find((item) => item.id === productId);
  if (!target) return;
  target.quantity = safeQuantity > 0 ? safeQuantity : 1;
  saveCart(cart);
  updateCartCounter();
  renderOrderItems();
}

function renderProducts(products) {
  const container = $("#productList");
  if (!container.length) return;
  container.empty();

  products.forEach((product) => {
    container.append(`
      <div class="col-md-6 col-lg-4 reveal">
        <article class="glass-card p-3 h-100 product-card">
          <div class="overflow-hidden rounded-4 mb-3">
            <img src="${product.image}" alt="${product.name}" class="product-image">
          </div>
          <div class="d-flex justify-content-between align-items-start gap-2">
            <div>
              <h5 class="mb-1">${product.name}</h5>
              <small class="text-muted-custom text-capitalize">${product.category}</small>
            </div>
            <span class="badge rating-pill">${product.rating} ★</span>
          </div>
          <p class="text-muted-custom mt-2 small mb-3">${product.description}</p>
          <div class="d-flex justify-content-between align-items-center">
            <strong>${formatPrice(product.price)}</strong>
            <button class="btn premium-btn rounded-pill px-3 add-btn" data-id="${product.id}">Add to Cart</button>
          </div>
        </article>
      </div>
    `);
  });

  $(".add-btn").on("click", function handleAddClick() {
    addToCart(Number($(this).data("id")));
  });

  activateReveal();
}

function applyFilters() {
  const filtered = allProducts.filter((item) => {
    const categoryMatch = activeCategory === "all" || item.category === activeCategory;
    const searchMatch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    return categoryMatch && searchMatch;
  });
  renderProducts(filtered);
}

function initMenuControls() {
  $(".filter-btn").on("click", function handleFilter() {
    $(".filter-btn").removeClass("active");
    $(this).addClass("active");
    activeCategory = $(this).data("category");
    applyFilters();
  });

  $("#searchInput").on("input", function handleSearch() {
    searchTerm = $(this).val();
    applyFilters();
  });
}

function renderFeatured() {
  const wrapper = $("#featuredProducts");
  if (!wrapper.length) return;
  wrapper.empty();
  allProducts.slice(0, 3).forEach((product) => {
    wrapper.append(`
      <div class="col-md-4 reveal">
        <div class="glass-card product-card p-3 h-100">
          <div class="overflow-hidden rounded-4 mb-3">
            <img src="${product.image}" alt="${product.name}" class="product-image">
          </div>
          <h5>${product.name}</h5>
          <p class="text-muted-custom small">${product.description}</p>
          <div class="d-flex justify-content-between align-items-center">
            <span class="fw-bold">${formatPrice(product.price)}</span>
            <button class="btn premium-btn rounded-pill px-3 add-btn" data-id="${product.id}">Add</button>
          </div>
        </div>
      </div>
    `);
  });
  $("#featuredProducts .add-btn").on("click", function onHomeAdd() {
    addToCart(Number($(this).data("id")));
  });
  activateReveal();
}

function renderOrderItems() {
  const orderBody = $("#orderItems");
  const totalText = $("#cartTotal");
  if (!orderBody.length || !totalText.length) return;

  const cart = getCart();
  orderBody.empty();
  if (!cart.length) {
    orderBody.append(`
      <tr>
        <td colspan="5" class="text-center text-muted-custom py-4">Your cart is empty. Add delicious treats from our menu.</td>
      </tr>
    `);
    totalText.text(formatPrice(0));
    return;
  }

  let total = 0;
  cart.forEach((item) => {
    const lineTotal = item.price * item.quantity;
    total += lineTotal;
    orderBody.append(`
      <tr>
        <td>${item.name}</td>
        <td>${formatPrice(item.price)}</td>
        <td>
          <input type="number" class="form-control cart-qty qty-input" data-id="${item.id}" value="${item.quantity}" min="1">
        </td>
        <td>${formatPrice(lineTotal)}</td>
        <td><button class="btn btn-sm btn-outline-danger remove-btn" data-id="${item.id}">Remove</button></td>
      </tr>
    `);
  });
  totalText.text(formatPrice(total));

  $(".qty-input").on("change", function onQtyChange() {
    setQuantity(Number($(this).data("id")), Number($(this).val()));
  });
  $(".remove-btn").on("click", function onRemoveClick() {
    removeFromCart(Number($(this).data("id")));
  });
}

function validateCheckoutForm() {
  const form = document.getElementById("checkoutForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const cart = getCart();
    if (!cart.length) {
      showToast("Your cart is empty");
      return;
    }
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }
    saveCart([]);
    updateCartCounter();
    renderOrderItems();
    form.reset();
    form.classList.remove("was-validated");
    showToast("Order placed successfully! We will contact you soon.");
  });
}

function validateContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }
    form.reset();
    form.classList.remove("was-validated");
    showToast("Message sent successfully!");
  });
}

function initThemeToggle() {
  const toggle = $("#themeToggle");
  if (!toggle.length) return;
  const currentTheme = localStorage.getItem(THEME_KEY) || "light";
  if (currentTheme === "dark") {
    $("body").addClass("dark-mode");
  }
  toggle.text($("body").hasClass("dark-mode") ? "Light Mode" : "Dark Mode");

  toggle.on("click", () => {
    $("body").toggleClass("dark-mode");
    const mode = $("body").hasClass("dark-mode") ? "dark" : "light";
    localStorage.setItem(THEME_KEY, mode);
    toggle.text(mode === "dark" ? "Light Mode" : "Dark Mode");
  });
}

function activateReveal() {
  const reveals = document.querySelectorAll(".reveal");
  reveals.forEach((element) => {
    const top = element.getBoundingClientRect().top;
    if (top < window.innerHeight - 60) {
      element.classList.add("show");
    }
  });
}

function initSmoothScroll() {
  $("a[href^='#']").on("click", function onAnchorClick(event) {
    const target = $(this.getAttribute("href"));
    if (!target.length) return;
    event.preventDefault();
    $("html, body").animate({ scrollTop: target.offset().top - 70 }, 550);
  });
}

function rotateTestimonials() {
  const testimonials = $(".testimonial-item");
  if (!testimonials.length) return;
  let index = 0;
  setInterval(() => {
    testimonials.removeClass("d-block").addClass("d-none");
    index = (index + 1) % testimonials.length;
    testimonials.eq(index).removeClass("d-none").addClass("d-block");
  }, 3500);
}

function hideLoader(immediate = false) {
  const loader = document.getElementById("loader");
  if (!loader) return;
  if (immediate) {
    loader.classList.add("hidden");
    return;
  }
  setTimeout(() => loader.classList.add("hidden"), 650);
}

function initData() {
  $.ajax({
    url: "products.json",
    method: "GET",
    dataType: "json"
  })
    .done((data) => {
      allProducts = data;
      renderProducts(allProducts);
      renderFeatured();
      renderOrderItems();
      hideLoader(true);
    })
    .fail(() => {
      $("#productList, #featuredProducts").html("<p class='text-danger'>Unable to load products right now.</p>");
      hideLoader(true);
    });
}

$(document).ready(() => {
  updateCartCounter();
  initData();
  initMenuControls();
  validateCheckoutForm();
  validateContactForm();
  initThemeToggle();
  initSmoothScroll();
  rotateTestimonials();
  hideLoader();
  activateReveal();
  $(window).on("scroll", activateReveal);
  $(window).on("load", () => hideLoader(true));
  setTimeout(() => hideLoader(true), 3000);

  // Login form handler
  $("#loginForm").on("submit", function(e) {
    e.preventDefault();
    const email = $("#loginEmail").val().trim();
    const password = $("#loginPassword").val();
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      setLoggedInUser(user);
      showToast("Login successful! Welcome back.");
      setTimeout(() => window.location.href = "./index.html", 1000);
    } else {
      showToast("Invalid email or password.");
    }
  });

  // Register form handler
  $("#registerForm").on("submit", function(e) {
    e.preventDefault();
    const name = $("#signupName").val().trim();
    const email = $("#signupEmail").val().trim();
    const password = $("#signupPassword").val();
    const confirmPassword = $("#signupConfirmPassword").val();
    if (password !== confirmPassword) {
      showToast("Passwords do not match.");
      return;
    }
    const users = getUsers();
    if (users.find(u => u.email === email)) {
      showToast("Email already registered.");
      return;
    }
    const newUser = { name, email, password };
    users.push(newUser);
    saveUsers(users);
    showToast("Registration successful! Please log in.");
    // Switch to login tab
    $('#login-tab').tab('show');
  });

  // Check login status and update navbar
  const loggedInUser = getLoggedInUser();
  if (loggedInUser) {
    const navbar = $("#navbarMain .navbar-nav");
    navbar.find("li:contains('Login'), li:contains('Signup')").remove();
    navbar.append(`<li class="nav-item"><span class="nav-link">Welcome ${loggedInUser.name}</span></li>`);
    navbar.append(`<li class="nav-item"><button class="btn soft-btn rounded-pill btn-sm" onclick="logout()">Logout</button></li>`);
  }
});