// ---------------------------
// Funcionalidad del carrito
// ---------------------------

let cart = [];
let selectedColor = '';

// ---------------------------
// Elementos del DOM
// ---------------------------

const cartToggle = document.getElementById('cartToggle');
const cartSidebar = document.getElementById('cartSidebar');
const closeCart = document.getElementById('closeCart');
const overlay = document.getElementById('overlay');
const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const emptyCartMessage = document.getElementById('emptyCartMessage');
const cartTotal = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');

// ---------------------------
// Inicializar la aplicación
// ---------------------------

function init() {
  loadCart();
  setupEventListeners();
  updateCartUI();
}

// ---------------------------
// Configurar oyentes de eventos
// ---------------------------

function setupEventListeners() {
  // Alternar carrito
  cartToggle.addEventListener('click', toggleCart);

  // Cerrar carrito
  closeCart.addEventListener('click', toggleCart);

  // Superposición (clic para cerrar)
  overlay.addEventListener('click', toggleCart);

  // Botones agregar al carrito
  document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', addToCartHandler);
  });

  // Selección del color
  document.querySelectorAll('.color-option').forEach(button => {
    button.addEventListener('click', selectColor);
  });

  // Botón de pago
  checkoutBtn.addEventListener('click', checkout);
}

// ---------------------------
// Activar o desactivar visibilidad del carrito
// ---------------------------

function toggleCart() {
  cartSidebar.classList.toggle('open');
  overlay.classList.toggle('active');
  document.body.classList.toggle('no-scroll');
}

// ---------------------------
// Manejar la selección de color
// ---------------------------

function selectColor(e) {
  const colorButton = e.target;
  const colorOptions = colorButton.parentElement.querySelectorAll('.color-option');
  colorOptions.forEach(btn => btn.classList.remove('active'));
  colorButton.classList.add('active');
  selectedColor = colorButton.getAttribute('data-color');
}

// ---------------------------
// Agregar producto al carrito
// ---------------------------

function addToCartHandler(e) {
  const button = e.target;
  const id = button.getAttribute('data-id');
  const name = button.getAttribute('data-name');
  const price = parseFloat(button.getAttribute('data-price'));

  const colorOptions = button.parentElement.querySelectorAll('.color-option');
  let color = selectedColor;

  if (!color && colorOptions.length > 0) {
    color = colorOptions[0].getAttribute('data-color');
    colorOptions[0].classList.add('active');
  }

  addToCart(id, name, price, color);
  showNotification(`${name} agregado al carrito`);
}

// ---------------------------
// Añadir artículo al carrito
// ---------------------------

function addToCart(id, name, price, color) {
  const existingItemIndex = cart.findIndex(item => item.id === id && item.color === color);

  if (existingItemIndex !== -1) {
    cart[existingItemIndex].quantity += 1;
  } else {
    cart.push({
      id,
      name,
      price,
      color,
      quantity: 1,
    });
  }

  saveCart();
  updateCartUI();

  if (!cartSidebar.classList.contains('open')) {
    toggleCart();
  }
}

// ---------------------------
// Quitar artículo del carrito
// ---------------------------

function removeFromCart(id, color) {
  cart = cart.filter(item => !(item.id === id && item.color === color));
  saveCart();
  updateCartUI();
}

// ---------------------------
// Actualizar cantidad de artículo
// ---------------------------

function updateQuantity(id, color, newQuantity) {
  const itemIndex = cart.findIndex(item => item.id === id && item.color === color);

  if (itemIndex !== -1) {
    if (newQuantity <= 0) {
      removeFromCart(id, color);
    } else {
      cart[itemIndex].quantity = newQuantity;
      saveCart();
      updateCartUI();
    }
  }
}

// ---------------------------
// Guardar y cargar carrito (localStorage)
// ---------------------------

function saveCart() {
  localStorage.setItem('shoppingCart', JSON.stringify(cart));
}

function loadCart() {
  const savedCart = localStorage.getItem('shoppingCart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
  }
}

// ---------------------------
// Actualizar interfaz del carrito
// ---------------------------

function updateCartUI() {
  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  cartCount.textContent = totalItems;

  if (cart.length === 0) {
    emptyCartMessage.style.display = 'block';
    emptyCartMessage.innerHTML = '<p class="empty-cart-message">Tu carrito está vacío</p>';
  } else {
    emptyCartMessage.style.display = 'none';
    renderCartItems();
  }

  updateCartTotal();
}

// ---------------------------
// Renderizar artículos del carrito
// ---------------------------

function renderCartItems() {
  cartItems.innerHTML = '';

  cart.forEach(item => {
    const cartItemElement = document.createElement('div');
    cartItemElement.className = 'cart-item';
    cartItemElement.innerHTML = `
      <div class="cart-item">
        <img src="https://placeholder-image-service.onrender.com/image/60x60?prompt=fashion+product&thumbnail&id-thumb=${item.id}" alt="Miniatura de ${item.name}">
        <div class="cart-item-details">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-color">Color: ${item.color}</div>
          <div class="cart-item-price">$${item.price.toFixed(2)}</div>
          <div class="quantity-control">
            <button class="quantity-btn decrease" data-id="${item.id}" data-color="${item.color}">-</button>
            <input type="number" class="quantity-input" value="${item.quantity}" min="1" data-id="${item.id}" data-color="${item.color}">
            <button class="quantity-btn increase" data-id="${item.id}" data-color="${item.color}">+</button>
          </div>
          <button class="remove-item" data-id="${item.id}" data-color="${item.color}">Eliminar</button>
        </div>
      </div>
    `;
    cartItems.appendChild(cartItemElement);
  });

  // Eventos para aumentar/disminuir cantidad
  document.querySelectorAll('.quantity-btn.increase').forEach(button => {
    button.addEventListener('click', function() {
      const id = this.getAttribute('data-id');
      const color = this.getAttribute('data-color');
      const item = cart.find(item => item.id === id && item.color === color);
      if (item) updateQuantity(id, color, item.quantity + 1);
    });
  });

  document.querySelectorAll('.quantity-btn.decrease').forEach(button => {
    button.addEventListener('click', function() {
      const id = this.getAttribute('data-id');
      const color = this.getAttribute('data-color');
      const item = cart.find(item => item.id === id && item.color === color);
      if (item) updateQuantity(id, color, item.quantity - 1);
    });
  });

  document.querySelectorAll('.quantity-input').forEach(input => {
    input.addEventListener('change', function() {
      const id = this.getAttribute('data-id');
      const color = this.getAttribute('data-color');
      const newQuantity = parseInt(this.value) || 1;
      updateQuantity(id, color, newQuantity);
    });
  });

  document.querySelectorAll('.remove-item').forEach(button => {
    button.addEventListener('click', function() {
      const id = this.getAttribute('data-id');
      const color = this.getAttribute('data-color');
      removeFromCart(id, color);
    });
  });
}

// ---------------------------
// Calcular total del carrito
// ---------------------------

function updateCartTotal() {
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  cartTotal.textContent = `$${total.toFixed(2)}`;
}

// ---------------------------
// Finalizar compra
// ---------------------------

function checkout() {
  if (cart.length === 0) {
    alert('Tu carrito está vacío. Agrega algunos productos antes de finalizar la compra.');
    return;
  }

  const confirmed = confirm(`¿Estás seguro de que quieres finalizar tu compra por un total de ${cartTotal.textContent}?`);

  if (confirmed) {
    alert('¡Compra realizada con éxito! Gracias por tu compra.');
    cart = [];
    saveCart();
    updateCartUI();
    toggleCart();
  }
}

// ---------------------------
// Mostrar notificaciones
// ---------------------------

function showNotification(message) {
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: #27ac60;
    color: white;
    padding: 15px 20px;
    border-radius: 5px;
    z-index: 1000;
    opacity: 0;
    transform: translateY(20px);
    transition: opacity 0.3s, transform 0.3s;
  `;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.opacity = '1';
    notification.style.transform = 'translateY(0)';
  }, 10);

  setTimeout(() => {
    notification.style.opacity = '0';
    notification.style.transform = 'translateY(20px)';
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}

// ---------------------------
// Iniciar aplicación al cargar DOM
// ---------------------------

document.addEventListener('DOMContentLoaded', init);