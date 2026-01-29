// GreenCart Shopping Cart Logic
let cart = [];
let isCartOpen = false;

// Initialize cart from localStorage if available
document.addEventListener('DOMContentLoaded', () => {
  const savedCart = localStorage.getItem('greencart_basket');
  if (savedCart) {
    cart = JSON.parse(savedCart);
    updateCartUI();
  }

  // Initialize freshness indicators on page load
  const cards = document.querySelectorAll('.product-card');
  cards.forEach(card => {
    const harvestDate = card.dataset.harvest;
    const freshness = calculateFreshness(harvestDate);
    const ring = card.querySelector('.freshness-ring');

    // Update visual indicators if needed
    if (freshness.score < 50 && ring) {
      const circle = ring.querySelector('.circle');
      if (circle) circle.style.stroke = '#ef4444';
    }
  });
});

// Add item to cart
function addToCart(id, name, price) {
  const existingItem = cart.find(item => item.id === id);
    
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: id,
      name: name,
      price: price,
      quantity: 1
    });
  }
    
  saveCart();
  updateCartUI();
  showCartNotification(name);
    
  // Auto-open cart on first add
  if (cart.length === 1 && cart[0].quantity === 1) {
    setTimeout(() => toggleCart(), 300);
  }
}

// Remove item from cart
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  updateCartUI();
}

// Update quantity
function updateQuantity(id, change) {
  const item = cart.find(item => item.id === id);
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(id);
    } else {
      saveCart();
      updateCartUI();
    }
  }
}

// Save cart to localStorage
function saveCart() {
  localStorage.setItem('greencart_basket', JSON.stringify(cart));
}

// Calculate total
function getCartTotal() {
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Update cart UI
function updateCartUI() {
  const cartCount = document.getElementById('cartCount');
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');
  const emptyState = document.getElementById('emptyState');
    
  // Update badge
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  if (cartCount) {
    cartCount.textContent = totalItems;
    cartCount.style.display = totalItems > 0 ? 'block' : 'none';
  }
    
  // Show/hide empty state
  if (!cartItems || !emptyState) return;

  if (cart.length === 0) {
    emptyState.style.display = 'block';
    cartItems.style.display = 'none';
  } else {
    emptyState.style.display = 'none';
    cartItems.style.display = 'flex';
        
    // Render items
    cartItems.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-details">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
          <div class="cart-item-controls">
            <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
            <span>${item.quantity}</span>
            <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
            <button class="remove-item" onclick="removeFromCart(${item.id})">Remove</button>
          </div>
        </div>
      </div>
    `).join('');
  }
    
  // Update total
  if (cartTotal) cartTotal.textContent = '$' + getCartTotal().toFixed(2);
}

// Toggle cart sidebar
function toggleCart() {
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
    
  isCartOpen = !isCartOpen;
    
  if (isCartOpen) {
    sidebar.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  } else {
    sidebar.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// Checkout process
function checkout() {
  if (cart.length === 0) {
    alert('Your harvest basket is empty. Add fresh produce first!');
    return;
  }
    
  const total = getCartTotal().toFixed(2);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    
  // Simulate checkout
  const confirmed = confirm(`Proceeding to shipping for ${itemCount} items totaling $${total}.\n\nIn the full version, this will connect to Stripe payment and logistics APIs.`);
    
  if (confirmed) {
    // Clear cart after successful order
    cart = [];
    saveCart();
    updateCartUI();
    toggleCart();
    alert('Order placed! (Demo mode - no payment processed)');
  }
}

// Visual feedback when adding to cart
function showCartNotification(productName) {
  // Create floating notification
  const notif = document.createElement('div');
  notif.style.cssText = `
    position: fixed;
    top: 100px;
    right: 20px;
    background: var(--forest);
    color: white;
    padding: 1rem 1.5rem;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 1000;
    font-weight: 500;
    transform: translateX(400px);
    transition: transform 0.3s ease-out;
  `;
  notif.textContent = `Added ${productName} to basket`;
  document.body.appendChild(notif);
    
  // Animate in
  setTimeout(() => {
    notif.style.transform = 'translateX(0)';
  }, 100);
    
  // Remove after 3 seconds
  setTimeout(() => {
    notif.style.transform = 'translateX(400px)';
    setTimeout(() => notif.remove(), 300);
  }, 3000);
}

// Calculate freshness score based on harvest date
function calculateFreshness(harvestDate) {
  const harvest = new Date(harvestDate);
  const now = new Date();
  const daysDiff = Math.floor((now - harvest) / (1000 * 60 * 60 * 24));
    
  if (daysDiff === 0) return { score: 100, status: 'Just Harvested', color: '#22c55e' };
  if (daysDiff === 1) return { score: 90, status: 'Yesterday', color: '#86efac' };
  if (daysDiff <= 3) return { score: 75, status: `${daysDiff} days`, color: '#F2CC8F' };
  if (daysDiff <= 7) return { score: 50, status: `${daysDiff} days`, color: '#fb923c' };
  return { score: 20, status: 'Fading', color: '#ef4444' };
}
