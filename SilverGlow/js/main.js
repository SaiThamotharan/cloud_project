// --- Cart Management using LocalStorage ---
let cart = JSON.parse(localStorage.getItem('silverglow_cart')) || [];

// Update cart count in header
function updateCartCount() {
  const cartCountEl = document.getElementById('cart-count');
  if (cartCountEl) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountEl.textContent = totalItems;
  }
}

// Add item to cart
function addToCart(productId, quantity = 1) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({ ...product, quantity });
  }

  localStorage.setItem('silverglow_cart', JSON.stringify(cart));
  updateCartCount();
  
  // Show a simple toast or alert
  alert(`${product.name} added to cart!`);
}

// Remove item from cart
function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  localStorage.setItem('silverglow_cart', JSON.stringify(cart));
  updateCartCount();
  renderCart(); // Re-render if on cart page
}

// Update item quantity
function updateQuantity(productId, newQuantity) {
  if (newQuantity < 1) return;
  const item = cart.find(item => item.id === productId);
  if (item) {
    item.quantity = parseInt(newQuantity);
    localStorage.setItem('silverglow_cart', JSON.stringify(cart));
    updateCartCount();
    renderCart(); // Re-render if on cart page
  }
}

// --- Page Specific Rendering ---

// Render featured products on Home Page
function renderFeaturedProducts() {
  const container = document.getElementById('featured-products-container');
  if (!container) return;

  // Display first 4 products
  const featured = products.slice(0, 4);
  let html = '';
  
  featured.forEach(product => {
    html += `
      <div class="product-card">
        <div class="product-img">
          <img src="${product.image}" alt="${product.name}">
          <div class="product-overlay">
            <button class="btn btn-primary" onclick="addToCart(${product.id})">Add to Cart</button>
          </div>
        </div>
        <div class="product-info">
          <p class="product-category">${product.category}</p>
          <h3 class="product-title"><a href="product.html?id=${product.id}">${product.name}</a></h3>
          <p class="product-price">$${product.price.toFixed(2)}</p>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

// Render products on Shop Page
function renderShopProducts(category = 'all') {
  const container = document.getElementById('shop-products-container');
  if (!container) return;

  let filtered = products;
  if (category !== 'all') {
    filtered = products.filter(p => p.category === category);
  }

  let html = '';
  filtered.forEach(product => {
    html += `
      <div class="product-card">
        <div class="product-img">
          <img src="${product.image}" alt="${product.name}">
          <div class="product-overlay">
            <button class="btn btn-primary" onclick="addToCart(${product.id})">Add to Cart</button>
          </div>
        </div>
        <div class="product-info">
          <p class="product-category">${product.category}</p>
          <h3 class="product-title"><a href="product.html?id=${product.id}">${product.name}</a></h3>
          <p class="product-price">$${product.price.toFixed(2)}</p>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

// Render single product details
function renderProductDetails() {
  const container = document.getElementById('product-details-wrapper');
  if (!container) return;

  const urlParams = new URLSearchParams(window.location.search);
  const productId = parseInt(urlParams.get('id'));
  const product = products.find(p => p.id === productId);

  if (!product) {
    container.innerHTML = '<p>Product not found.</p>';
    return;
  }

  container.innerHTML = `
    <div class="product-gallery">
      <img src="${product.image}" alt="${product.name}">
    </div>
    <div class="product-meta">
      <p class="product-category" style="margin-bottom: 1rem;">Home / ${product.category}</p>
      <h1>${product.name}</h1>
      <p class="price">$${product.price.toFixed(2)}</p>
      <p class="description">${product.description}</p>
      
      <div class="quantity-selector">
        <label for="qty">Quantity:</label>
        <input type="number" id="qty" value="1" min="1">
      </div>
      
      <div class="action-buttons">
        <button class="btn btn-primary" id="btn-add-to-cart">Add to Cart</button>
        <button class="btn btn-secondary"><i class="far fa-heart"></i> Wishlist</button>
      </div>
    </div>
  `;

  document.getElementById('btn-add-to-cart').addEventListener('click', () => {
    const qty = parseInt(document.getElementById('qty').value);
    addToCart(product.id, qty);
  });
}

// Render Cart Page
function renderCart() {
  const tbody = document.getElementById('cart-tbody');
  const subtotalEl = document.getElementById('cart-subtotal');
  const totalEl = document.getElementById('cart-total');
  if (!tbody) return;

  if (cart.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:2rem;">Your cart is empty.</td></tr>';
    if(subtotalEl) subtotalEl.textContent = '$0.00';
    if(totalEl) totalEl.textContent = '$0.00';
    return;
  }

  let html = '';
  let total = 0;

  cart.forEach(item => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;
    
    html += `
      <tr>
        <td>
          <div class="cart-item-info">
            <img src="${item.image}" alt="${item.name}">
            <div>
              <p style="font-weight:600;">${item.name}</p>
              <button onclick="removeFromCart(${item.id})" style="border:none; background:none; color:red; cursor:pointer; font-size:0.8rem; margin-top:5px;">Remove</button>
            </div>
          </div>
        </td>
        <td>$${item.price.toFixed(2)}</td>
        <td>
          <input type="number" value="${item.quantity}" min="1" style="width:60px; padding:0.3rem;" onchange="updateQuantity(${item.id}, this.value)">
        </td>
        <td style="font-weight:bold;">$${itemTotal.toFixed(2)}</td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
  
  if (subtotalEl) subtotalEl.textContent = '$' + total.toFixed(2);
  if (totalEl) totalEl.textContent = '$' + total.toFixed(2);
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  renderFeaturedProducts();
  renderShopProducts();
  renderProductDetails();
  renderCart();

  // Mobile menu toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });
  }

  // Filter functionality on shop page
  const filterBtns = document.querySelectorAll('.filter-btn');
  if (filterBtns.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        // Remove active class from all
        filterBtns.forEach(b => b.classList.remove('active'));
        // Add active class to clicked
        e.target.classList.add('active');
        
        const category = e.target.getAttribute('data-filter');
        renderShopProducts(category);
      });
    });
  }
});
