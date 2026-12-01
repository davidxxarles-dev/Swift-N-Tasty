(function () {
  const CART_KEY = 'snt_cart_v1';

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  function addToCart(item) {
    const cart = getCart();
    const existing = cart.find(i => i.name === item.name);
    if (existing) {
      existing.qty = (existing.qty || 0) + (item.qty || 1);
    } else {
      cart.push({
        name: item.name,
        price: Number(item.price) || 0,
        img: item.img || '',
        qty: item.qty || 1
      });
    }
    saveCart(cart);
    // small visual feedback
    flashMessage(`${item.name} added to cart`);
    updateCartCount();
  }

  function updateQuantity(name, qty) {
    const cart = getCart();
    const i = cart.find(it => it.name === name);
    if (!i) return;
    i.qty = Math.max(0, Math.floor(qty) || 0);
    if (i.qty === 0) {
      removeItem(name);
      return;
    }
    saveCart(cart);
    renderCart();
    updateCartCount();
  }

  function removeItem(name) {
    let cart = getCart();
    cart = cart.filter(it => it.name !== name);
    saveCart(cart);
    renderCart();
    updateCartCount();
  }

  function clearCart() {
    saveCart([]);
    renderCart();
    updateCartCount();
  }

  function formatPrice(n) {
    return '$' + (Number(n) || 0).toFixed(2);
  }

  function flashMessage(text) {
    const el = document.createElement('div');
    el.textContent = text;
    el.style.position = 'fixed';
    el.style.bottom = '20px';
    el.style.right = '20px';
    el.style.background = '#222';
    el.style.color = '#fff';
    el.style.padding = '10px 14px';
    el.style.borderRadius = '6px';
    el.style.opacity = '0.95';
    el.style.zIndex = 9999;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }

  function renderCart() {
    const container = document.getElementById('cart-container');
    if (!container) return;
    const cart = getCart();
    if (!cart.length) {
      container.innerHTML = `
        <div class="text-center">
          <p>Your cart is empty.</p>
          <a href="menu.html" class="order_online">Browse Menu</a>
        </div>
      `;
      return;
    }

    let total = 0;
    const rows = cart.map(item => {
      const line = item.price * item.qty;
      total += line;
      return `
        <div class="cart-row" data-name="${escapeHtml(item.name)}" style="display:flex;align-items:center;margin-bottom:18px;">
          <div style="width:90px;height:90px;overflow:hidden;border-radius:8px;margin-right:16px;">
            <img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.name)}" style="width:100%;height:100%;object-fit:cover;">
          </div>
          <div style="flex:1;">
            <h5 style="margin:0 0 6px 0;">${escapeHtml(item.name)}</h5>
            <div style="display:flex;align-items:center;gap:12px;">
              <div><strong>${formatPrice(item.price)}</strong></div>
              <div>
                <button class="qty-decrease" data-name="${escapeHtml(item.name)}" style="padding:6px 8px;">-</button>
                <input class="qty-input" data-name="${escapeHtml(item.name)}" type="number" value="${item.qty}" min="0" style="width:60px;text-align:center;margin:0 6px;padding:6px;">
                <button class="qty-increase" data-name="${escapeHtml(item.name)}" style="padding:6px 8px;">+</button>
              </div>
              <div><span class="line-total">${formatPrice(line)}</span></div>
              <div>
                <button class="remove-item" data-name="${escapeHtml(item.name)}" style="padding:6px 10px;background:#ff5a5a;color:#fff;border:none;border-radius:6px;">Remove</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div>
        ${rows}
        <hr>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <button id="clear-cart" class="order_online" style="background:#ff5a5a;border:none;padding:8px 18px;">Clear Cart</button>
          </div>
          <div style="text-align:right;">
            <div style="font-size:18px;font-weight:700;">Total: <span id="cart-total">${formatPrice(total)}</span></div>
            <div style="margin-top:8px;">
              <a href="book.html" class="order_online" style="margin-right:10px;">Checkout (Book)</a>
            </div>
          </div>
        </div>
      </div>
    `;

    // attach events
    container.querySelectorAll('.qty-decrease').forEach(btn => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.name;
        const input = container.querySelector(`.qty-input[data-name="${cssEscape(name)}"]`);
        const newQty = Math.max(0, Number(input.value || 0) - 1);
        input.value = newQty;
        updateQuantity(name, newQty);
      });
    });

    container.querySelectorAll('.qty-increase').forEach(btn => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.name;
        const input = container.querySelector(`.qty-input[data-name="${cssEscape(name)}"]`);
        const newQty = Math.max(0, Number(input.value || 0) + 1);
        input.value = newQty;
        updateQuantity(name, newQty);
      });
    });

    container.querySelectorAll('.qty-input').forEach(input => {
      input.addEventListener('change', () => {
        const name = input.dataset.name;
        const newQty = Math.max(0, Math.floor(Number(input.value) || 0));
        input.value = newQty;
        updateQuantity(name, newQty);
      });
    });

    container.querySelectorAll('.remove-item').forEach(btn => {
      btn.addEventListener('click', () => {
        removeItem(btn.dataset.name);
      });
    });

    const clearBtn = document.getElementById('clear-cart');
    if (clearBtn) clearBtn.addEventListener('click', () => {
      if (confirm('Clear the whole cart?')) clearCart();
    });
  }

  // Add button listeners on pages that show menu items
  function initAddButtons() {
    document.querySelectorAll('.add-to-cart').forEach(btn => {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        const name = this.dataset.name;
        const price = Number(this.dataset.price) || 0;
        const img = this.dataset.img || '';
        addToCart({ name, price, img, qty: 1 });
      });
    });
  }

  function updateCartCount() {
    // optional: if you want to display count in navbar you can add element and update it here
    return;
  }

  // helpers
  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, function (m) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]; });
  }
  function cssEscape(s) {
    return (s || '').replace(/(["\s'\\])/g, '\\$1');
  }

  // init on DOM ready
  function init() {
    initAddButtons();
    renderCart();
    updateCartCount();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // expose for debugging
  window.sntCart = {
    getCart,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart
  };
})();