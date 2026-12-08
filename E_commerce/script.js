/* ================================================================
   SMART SHOP — MASTER SCRIPT (v5.0 FINAL)
   ----------------------------------------------------------------
   ✅ Hamburger menu — mobile pe smooth slide
   ✅ Add to Cart — auto redirect to checkout
   ✅ Cart badge sync across pages
   ✅ Checkout back → cart clear
   ✅ Login/Signup with localStorage
   ✅ Cart page with qty + remove + totals
   ✅ All forms validation
   ✅ Scroll reveal, sticky header, back-to-top
   ================================================================ */

'use strict';

/* ================================================================
   1. UTILITIES
   ================================================================ */
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const debounce = (fn, delay = 250) => {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
};

const formatPrice = (n) =>
  'PKR ' + Number(n || 0).toLocaleString('en-PK');

/* ================================================================
   2. TOAST NOTIFICATIONS
   ================================================================ */
const Toast = (() => {
  let container;

  const ensureStyles = () => {
    if ($('#toast-styles')) return;
    const style = document.createElement('style');
    style.id = 'toast-styles';
    style.textContent = `
      .toast-container {
        position: fixed; top: 20px; right: 20px; z-index: 99999;
        display: flex; flex-direction: column; gap: 10px;
        pointer-events: none;
      }
      .toast {
        background: #0f172a; color: #fff; padding: 14px 20px;
        border-radius: 10px; box-shadow: 0 12px 30px rgba(0,0,0,0.25);
        display: flex; align-items: center; gap: 12px;
        font-size: 14px; font-weight: 600; min-width: 240px;
        max-width: 360px; pointer-events: auto;
        border-left: 4px solid #0077cc;
        animation: toastIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .toast.success { border-left-color: #10b981; }
      .toast.error   { border-left-color: #e74c3c; }
      .toast.warning { border-left-color: #f59e0b; }
      .toast.hide    { animation: toastOut 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards; }
      @keyframes toastIn  { from { opacity: 0; transform: translateX(100%); } to { opacity: 1; transform: translateX(0); } }
      @keyframes toastOut { to   { opacity: 0; transform: translateX(100%); } }
      .toast-icon { font-size: 20px; }
    `;
    document.head.appendChild(style);
  };

  const show = (message, type = 'info', duration = 3000) => {
    ensureStyles();
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span>${message}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('hide');
      toast.addEventListener('animationend', () => toast.remove());
    }, duration);
  };

  return { show };
})();

/* ================================================================
   3. CART STORAGE
   ================================================================ */
const CART_KEY = 'smartshop_cart';

const getCart = () => {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
};

const saveCart = (cart) => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
  document.dispatchEvent(new CustomEvent('cart:updated', { detail: cart }));
};

const getCartCount = () =>
  getCart().reduce((s, i) => s + Number(i.qty || 1), 0);

const getCartTotal = () =>
  getCart().reduce((s, i) => s + Number(i.price || 0) * Number(i.qty || 1), 0);

const updateCartBadge = () => {
  const badges = $$('#cartCount');
  const count = getCartCount();
  badges.forEach((b) => (b.textContent = count));
};

const addToCart = (product) => {
  const cart = getCart();
  const existing = cart.find((i) => i.id === product.id);

  if (existing) {
    existing.qty = (existing.qty || 1) + 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart(cart);
  Toast.show(`${product.name} added! Redirecting...`, 'success', 1200);

  // Flag set — checkout ja rahe hain
  sessionStorage.setItem('redirecting_to_checkout', 'true');

  // Redirect to checkout after 1.2s
  setTimeout(() => {
    window.location.href = 'checkout.html';
  }, 1200);
};

/* ================================================================
   4. WISHLIST STORAGE
   ================================================================ */
const WISH_KEY = 'smartshop_wishlist';

const getWishlist = () => {
  try {
    const raw = localStorage.getItem(WISH_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
};

const saveWishlist = (list) =>
  localStorage.setItem(WISH_KEY, JSON.stringify(list));

/* ================================================================
   5. USERS STORAGE (login/signup)
   ================================================================ */
const USERS_KEY = 'smartshop_users';

const getUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch { return []; }
};

const saveUsers = (users) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

/* ================================================================
   6. HAMBURGER MENU — FIXED
   ================================================================ */
function toggleMenu() {
  const navMenu = $('.nav-menu');
  const navbar = $('.navbar');
  const hamburger = $('.hamburger');
  if (!navMenu || !hamburger) return;

  // Toggle state
  const isOpen = !navMenu.classList.contains('open');

  navMenu.classList.toggle('open', isOpen);
  navbar?.classList.toggle('open', isOpen);

  hamburger.textContent = isOpen ? '✕' : '☰';
  hamburger.setAttribute('aria-expanded', isOpen);

  // Inject styles once
  if (!document.getElementById('mobile-menu-style')) {
    const s = document.createElement('style');
    s.id = 'mobile-menu-style';
    s.textContent = `
      @media (max-width: 768px) {
        .nav-menu {
          display: none !important;
          flex-direction: column !important;
          width: 100%;
          padding: 15px 0;
          gap: 6px;
          list-style: none;
        }
        .nav-menu.open {
          display: flex !important;
        }
        .navbar.open {
          max-height: 600px !important;
          padding-bottom: 10px;
        }
        .nav-menu li {
          width: 100%;
        }
        .nav-menu li a {
          display: block;
          width: 100%;
          padding: 12px 16px;
        }
        .hamburger {
          display: block !important;
          cursor: pointer;
        }
      }
    `;
    document.head.appendChild(s);
  }
}
window.toggleMenu = toggleMenu;

document.addEventListener('click', (e) => {
  if (e.target.closest('.nav-menu a')) {
    $('.nav-menu')?.classList.remove('open');
    $('.navbar')?.classList.remove('open');
    const h = $('.hamburger');
    if (h) h.textContent = '☰';
  }
});

/* ================================================================
   7. PRODUCT CARDS — Add to Cart + Wishlist
   ================================================================ */
const initProductCards = () => {
  const cartBtns = $$('.add-cart-btn, .add-to-cart');
  console.log(`🛒 Found ${cartBtns.length} Add-to-Cart buttons`);

  if (!cartBtns.length) return;

  cartBtns.forEach((btn, index) => {
    btn.addEventListener('click', (e) => {
      console.log(`✅ Click on button ${index + 1}`);
      e.preventDefault();
      e.stopPropagation();

      const card = e.target.closest('.product-card, .offer-card');
      if (!card) {
        console.warn('⚠️ No product-card found');
        return;
      }

      // Name
      const name = (
        card.querySelector('.product-info h2') ||
        card.querySelector('.product-name') ||
        card.querySelector('.offer-content h3') ||
        card.querySelector('h2') ||
        card.querySelector('h3')
      )?.textContent.trim() || 'Product';

      // Price (strict — old price never picked)
      let priceEl =
        card.querySelector('.new-price') ||
        card.querySelector('.offer-price strong') ||
        card.querySelector('.product-info .product-price') ||
        card.querySelector('.product-price');

      let priceText = priceEl ? priceEl.textContent.trim() : '';

      if ((priceText.match(/PKR/gi) || []).length > 1) {
        const nums = priceText.match(/[\d,]+(\.\d+)?/g) || [];
        priceText = nums[nums.length - 1] || '0';
      }

      const price = parseFloat(priceText.replace(/[^\d.]/g, '')) || 0;
      console.log(`💰 [${name}] → PKR ${price}`);

      if (price === 0) {
        Toast.show('Price not found for this product', 'error');
        return;
      }

      const img = card.querySelector('.product-image img, .offer-image img')?.src || '';
      const id = name.toLowerCase().replace(/\s+/g, '-');

      // Button visual feedback
      const original = btn.innerHTML;
      btn.innerHTML = '✓ Added!';
      btn.disabled = true;
      btn.style.background = '#10b981';

      addToCart({ id, name, price, image: img });
    });
  });

  // Wishlist
  $$('.wishlist-btn').forEach((btn) => {
    const card = btn.closest('.product-card');
    if (!card) return;

    const name = card.querySelector('.product-name, h2, h3')
                     ?.textContent.trim() || 'Product';
    const id = name.toLowerCase().replace(/\s+/g, '-');

    if (getWishlist().some((i) => i.id === id)) {
      btn.textContent = '❤️';
      btn.style.color = '#e74c3c';
    }

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const list = getWishlist();
      const idx = list.findIndex((i) => i.id === id);

      if (idx > -1) {
        list.splice(idx, 1);
        btn.textContent = '♡';
        btn.style.color = '';
        Toast.show(`${name} removed from wishlist`, 'info');
      } else {
        list.push({ id, name });
        btn.textContent = '❤️';
        btn.style.color = '#e74c3c';
        Toast.show(`${name} added to wishlist! ❤️`, 'success');
      }
      saveWishlist(list);
      btn.style.transform = 'scale(1.4)';
      setTimeout(() => (btn.style.transform = ''), 200);
    });
  });
};

/* ================================================================
   8. LIVE SEARCH
   ================================================================ */
const initSearch = () => {
  const input = $('#searchInput');
  const btn = $('#searchBtn');
  if (!input) return;

  const handle = () => {
    const q = input.value.trim().toLowerCase();
    const cards = $$('.product-card, .offer-card, .category-card');
    if (!cards.length) return;

    if (!q) {
      cards.forEach((c) => (c.style.display = ''));
      return;
    }

    let found = 0;
    cards.forEach((card) => {
      const name = (
        card.querySelector('.product-name, .product-info h2, h2, h3, .category-content h3')
          ?.textContent || ''
      ).toLowerCase();
      const match = name.includes(q);
      card.style.display = match ? '' : 'none';
      if (match) found++;
    });

    if (found === 0) Toast.show('No products found 😕', 'warning');
  };

  input.addEventListener('input', debounce(handle, 300));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); handle(); }
  });
  btn?.addEventListener('click', (e) => { e.preventDefault(); handle(); });
};

/* ================================================================
   9. STICKY HEADER
   ================================================================ */
const initStickyHeader = () => {
  const header = $('.header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
      header.style.padding = '6px 40px';
      header.style.boxShadow = '0 6px 20px rgba(0,0,0,0.2)';
    } else {
      header.style.padding = '10px 40px';
      header.style.boxShadow = '0 3px 12px rgba(0,0,0,0.15)';
    }
  }, { passive: true });
};

/* ================================================================
   10. SCROLL REVEAL
   ================================================================ */
const initScrollReveal = () => {
  const targets = $$(
    '.product-card, .offer-card, .category-card, .about-card, ' +
    '.feature-card, .about-content, .about-image, .products-heading, ' +
    '.offers-hero-text, .categories-hero, .contact-info, .contact-form, ' +
    '.cart-item, .checkout-form, .checkout-summary, .login-card, ' +
    '.signup-card, .forgot-card, .footer-column'
  );

  if (!targets.length) return;

  if (!document.getElementById('reveal-style')) {
    const s = document.createElement('style');
    s.id = 'reveal-style';
    s.textContent = `
      .reveal {
        opacity: 0;
        transform: translateY(30px);
        transition: opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1),
                    transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
        will-change: opacity, transform;
      }
      .reveal.is-visible {
        opacity: 1;
        transform: translateY(0);
      }
    `;
    document.head.appendChild(s);
  }

  targets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 6) * 0.06}s`;
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
};

/* ================================================================
   11. BACK TO TOP
   ================================================================ */
const initBackToTop = () => {
  const btn = document.createElement('button');
  btn.innerHTML = '↑';
  btn.setAttribute('aria-label', 'Back to top');
  btn.style.cssText = `
    position: fixed; bottom: 30px; right: 30px;
    width: 48px; height: 48px; border-radius: 50%; border: none;
    background: #0077cc; color: white; font-size: 22px; cursor: pointer;
    box-shadow: 0 8px 20px rgba(0,119,204,0.35);
    opacity: 0; visibility: hidden; transform: translateY(20px);
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); z-index: 999;
  `;
  document.body.appendChild(btn);

  window.addEventListener('scroll', () => {
    const show = window.scrollY > 400;
    btn.style.opacity = show ? '1' : '0';
    btn.style.visibility = show ? 'visible' : 'hidden';
    btn.style.transform = show ? 'translateY(0)' : 'translateY(20px)';
  }, { passive: true });

  btn.addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: 'smooth' })
  );
};

/* ================================================================
   12. CART PAGE
   ================================================================ */
const initCartPage = () => {
  const container = $('.cart-items');
  const summary = $('.cart-summary');
  if (!container || !summary) return;

  const SHIPPING = 250;

  const render = () => {
    const cart = getCart();

    if (!cart.length) {
      container.innerHTML = `
        <div style="text-align:center;padding:60px 20px;color:#64748b;">
          <div style="font-size:60px;margin-bottom:15px;">🛒</div>
          <h2 style="color:#1e293b;margin-bottom:8px;">Your cart is empty</h2>
          <p>Start shopping to add items</p>
          <a href="products.html" class="btn-primary" style="margin-top:20px;display:inline-block;">
            Browse Products
          </a>
        </div>
      `;
      updateSummary();
      return;
    }

    container.innerHTML = cart.map((item) => `
      <div class="cart-item" data-id="${item.id}">
        <img src="${item.image || 'images/logo.jpeg'}" alt="${item.name}">
        <div class="cart-item-info">
          <h2>${item.name}</h2>
          <p>${formatPrice(item.price)}</p>
          <div class="quantity">
            <button data-action="dec">−</button>
            <span>${item.qty}</span>
            <button data-action="inc">+</button>
          </div>
        </div>
        <button class="remove-item" data-action="remove">🗑️ Remove</button>
      </div>
    `).join('');

    updateSummary();
  };

  const updateSummary = () => {
    const cart = getCart();
    const subtotal = cart.reduce((s, i) => s + Number(i.price) * Number(i.qty), 0);
    const shipping = subtotal > 0 ? SHIPPING : 0;
    const total = subtotal + shipping;

    const subEl  = $('#summarySubtotal');
    const shipEl = $('#summaryShipping');
    const totEl  = $('#summaryTotal');

    if (subEl)  subEl.textContent  = formatPrice(subtotal);
    if (shipEl) shipEl.textContent = formatPrice(shipping);
    if (totEl)  totEl.textContent  = formatPrice(total);

    if (!subEl || !shipEl || !totEl) {
      const rows = $$('.summary-row', summary);
      if (rows[0]) rows[0].lastElementChild.textContent = formatPrice(subtotal);
      if (rows[1]) rows[1].lastElementChild.textContent = formatPrice(shipping);
      const t = $('.summary-total strong', summary);
      if (t) t.textContent = formatPrice(total);
    }
  };

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const itemEl = btn.closest('.cart-item');
    const id = itemEl?.dataset.id;
    const action = btn.dataset.action;
    if (!id || !action) return;

    const cart = getCart();
    const item = cart.find((i) => i.id === id);
    if (!item) return;

    if (action === 'inc') item.qty = Number(item.qty) + 1;
    if (action === 'dec') item.qty = Math.max(1, Number(item.qty) - 1);
    if (action === 'remove') {
      const idx = cart.findIndex((i) => i.id === id);
      cart.splice(idx, 1);
      Toast.show(`${item.name} removed`, 'info');
    }

    saveCart(cart);
    render();
  });

  document.addEventListener('cart:updated', render);
  render();
};

/* ================================================================
   13. CHECKOUT PAGE
   ================================================================ */
const initCheckoutPage = () => {
  const form = $('#checkoutForm');
  if (!form) return;

  const SHIPPING = 250;

  const fillSummary = () => {
    const subtotal = getCartTotal();
    const shipping = subtotal > 0 ? SHIPPING : 0;
    const total = subtotal + shipping;

    const rows = $$('.checkout-summary-row');
    if (rows[0]) rows[0].lastElementChild.textContent = formatPrice(subtotal);
    if (rows[1]) rows[1].lastElementChild.textContent = formatPrice(shipping);

    const totalEl = $('.checkout-total strong');
    if (totalEl) totalEl.textContent = formatPrice(total);
  };

  fillSummary();
  document.addEventListener('cart:updated', fillSummary);

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = $('#name')?.value.trim();
    const email = $('#email')?.value.trim();
    const phone = $('#phone')?.value.trim();
    const address = $('#address')?.value.trim();

    if (!name || !email || !phone || !address) {
      Toast.show('Please fill all required fields', 'error');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Toast.show('Please enter a valid email', 'error');
      return;
    }

    if (!/^[\d\s+\-()]{7,}$/.test(phone)) {
      Toast.show('Please enter a valid phone number', 'error');
      return;
    }

    if (!getCart().length) {
      Toast.show('Your cart is empty!', 'warning');
      return;
    }

    Toast.show('🎉 Order placed successfully!', 'success', 4000);
    form.reset();
    saveCart([]);
    sessionStorage.removeItem('redirecting_to_checkout');
    setTimeout(() => (window.location.href = 'index.html'), 2000);
  });
};

/* ================================================================
   14. CONTACT FORM
   ================================================================ */
const initContactForm = () => {
  const form = $('.contact-form form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = $('#contact-name')?.value.trim();
    const email = $('#contact-email')?.value.trim();
    const message = $('#contact-message')?.value.trim();

    if (!name || !email || !message) {
      Toast.show('Please fill all required fields', 'error');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Toast.show('Please enter a valid email', 'error');
      return;
    }

    Toast.show('✅ Message sent! We\'ll reply soon.', 'success');
    form.reset();
  });
};

/* ================================================================
   15. LOGIN FORM
   ================================================================ */
const initLoginForm = () => {
  const form = $('#loginForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = $('#email')?.value.trim().toLowerCase();
    const password = $('#password')?.value;

    if (!email || !password) {
      Toast.show('Please fill all fields', 'error');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Toast.show('Please enter a valid email', 'error');
      return;
    }

    if (password.length < 6) {
      Toast.show('Password must be at least 6 characters', 'error');
      return;
    }

    const users = getUsers();
    const user = users.find((u) => u.email === email);

    if (!user) {
      Toast.show('❌ No account found. Please Sign Up first.', 'error', 4000);
      setTimeout(() => {
        if (confirm('Create account now?')) {
          window.location.href = 'sign-up.html';
        }
      }, 500);
      return;
    }

    if (user.password !== password) {
      Toast.show('❌ Incorrect password. Try again.', 'error');
      return;
    }

    Toast.show(`✅ Welcome back, ${user.name}!`, 'success', 2000);
    sessionStorage.setItem('logged_in_user', JSON.stringify({
      name: user.name,
      email: user.email,
    }));

    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1500);
  });
};

/* ================================================================
   16. SIGNUP FORM
   ================================================================ */
const initSignupForm = () => {
  const form = $('#signupForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = $('#fullname')?.value.trim();
    const email = $('#signup-email')?.value.trim().toLowerCase();
    const phone = $('#phone')?.value.trim();
    const pass = $('#signup-password')?.value;
    const confirm = $('#confirm-password')?.value;

    if (!name || !email || !phone || !pass || !confirm) {
      Toast.show('Please fill all fields', 'error');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Toast.show('Please enter a valid email', 'error');
      return;
    }

    if (!/^[\d\s+\-()]{7,}$/.test(phone)) {
      Toast.show('Please enter a valid phone number', 'error');
      return;
    }

    if (pass.length < 6) {
      Toast.show('Password must be at least 6 characters', 'error');
      return;
    }

    if (pass !== confirm) {
      Toast.show('Passwords do not match', 'error');
      return;
    }

    const users = getUsers();
    const exists = users.find((u) => u.email === email);

    if (exists) {
      Toast.show('This email is already registered! Please login.', 'error');
      return;
    }

    users.push({
      name,
      email,
      phone,
      password: pass,
      createdAt: new Date().toISOString(),
    });
    saveUsers(users);

    console.log('✅ User saved:', { name, email, phone });

    Toast.show('🎉 Account created! Please login.', 'success', 2000);

    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1500);
  });
};

/* ================================================================
   17. FORGOT PASSWORD
   ================================================================ */
const initForgotForm = () => {
  const form = $('.forgot-card form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = $('#forgot-email')?.value.trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Toast.show('Please enter a valid email', 'error');
      return;
    }

    const users = getUsers();
    const user = users.find((u) => u.email === email);

    if (!user) {
      Toast.show('❌ No account found with this email. Please Sign Up.', 'error', 4000);
      return;
    }

    Toast.show(`📧 Reset link sent to ${email}!`, 'success');
    form.reset();
  });
};

/* ================================================================
   18. BACK FROM CHECKOUT DETECTION
   ================================================================ */
const checkBackFromCheckout = () => {
  const isRedirecting = sessionStorage.getItem('redirecting_to_checkout');
  const isCheckoutPage = window.location.pathname.includes('checkout.html');

  if (isRedirecting && !isCheckoutPage) {
    localStorage.removeItem(CART_KEY);
    sessionStorage.removeItem('redirecting_to_checkout');
    updateCartBadge();
    setTimeout(() => {
      Toast.show('Cart cleared — checkout cancelled', 'warning');
    }, 500);
    console.log('🔄 Back from checkout — cart cleared');
  }
};

/* ================================================================
   19. INIT ALL
   ================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  console.log('%c🛍️ Smart Shop v5.0 loading...', 'color:#0077cc;font-weight:bold;');

  checkBackFromCheckout();

  initProductCards();
  initSearch();
  initStickyHeader();
  initScrollReveal();
  initBackToTop();
  initCartPage();
  initCheckoutPage();
  initContactForm();
  initLoginForm();
  initSignupForm();
  initForgotForm();
  updateCartBadge();

  window.addEventListener('storage', (e) => {
    if (e.key === CART_KEY) {
      updateCartBadge();
      document.dispatchEvent(new CustomEvent('cart:updated', { detail: getCart() }));
    }
  });

  console.log('%c✅ Smart Shop ready!', 'color:#10b981;font-weight:bold;font-size:14px;');
});

// Back/forward cache handling
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    console.log('📦 Page from cache');
    checkBackFromCheckout();
    updateCartBadge();
  }
});

/* ================================================================
   20. GLOBAL API
   ================================================================ */
window.SmartShop = {
  Toast,
  addToCart,
  getCart,
  getCartTotal,
  getCartCount,
  getWishlist,
  getUsers,
  saveCart,
};