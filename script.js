const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const rupiah = n => {
  const num = Number(n) || 0;
  return 'Rp' + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};
const toast = (msg, timeout = 2500) => {
  const container = $('#toastContainer');
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  container.appendChild(t);
  // GSAP animate
  if (window.gsap) {
    gsap.to(t, { autoAlpha: 1, y: 0, duration: 0.36, ease: 'power2.out' });
  } else {
    t.style.opacity = 1;
    t.style.transform = 'translateY(0)';
  }
  setTimeout(() => {
    if (window.gsap) {
      gsap.to(t, { autoAlpha: 0, y: 10, duration: 0.36, ease: 'power2.in', onComplete() { t.remove(); } });
    } else {
      t.remove();
    }
  }, timeout);
};

// app state
let cart = JSON.parse(localStorage.getItem('cart_v1')) || [];
const getCartCount = () => cart.reduce((s, i) => s + (i.qty || 1), 0);

// UI Elements
const navToggle = $('#navToggle');
const navLinks = $('#navLinks');
const cartBtn = $('#cartBtn');
const cartCountEl = $('#cartCount');
const cartSidebar = $('#cartSidebar');
const cartItemsEl = $('#cartItems');
const cartSubtotalEl = $('#cartSubtotal');
const closeCartBtn = $('#closeCart');
const overlay = $('#overlay');

const authModal = $('#authModal');
const loginBtn = $('#loginBtn');
const closeAuthBtn = $('#closeAuth');
const tabs = $$('.tab', authModal);
const authForms = $$('.auth-form', authModal);

const productGrid = $('#productGrid');
const searchInput = $('#searchInput');
const toastContainer = $('#toastContainer');
const yearEl = $('#year');

// Init year
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Mobile nav toggle
navToggle && navToggle.addEventListener('click', () => navLinks.classList.toggle('show'));
$$('.nav-links a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('show')));

// Render cart UI
function saveCart() {
  localStorage.setItem('cart_v1', JSON.stringify(cart));
  updateCartUI();
}

function updateCartUI() {
  // update badge
  cartCountEl.textContent = getCartCount();
  // render items
  cartItemsEl.innerHTML = '';
  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p style="padding:1rem;color:var(--muted)">Keranjang kosong. Tambahkan produk untuk memulai.</p>`;
    cartSubtotalEl.textContent = rupiah(0);
    return;
  }

  cart.forEach((item, idx) => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <img src="${item.image || 'https://via.placeholder.com/120x120?text=Product'}" alt="${item.name}">
      <div>
        <h4>${item.name}</h4>
        <div style="color:var(--muted);font-size:0.9rem">${rupiah(item.price)}</div>
      </div>
      <div class="cart-controls">
        <button class="qty-btn dec" data-i="${idx}">−</button>
        <div style="min-width:26px;text-align:center">${item.qty}</div>
        <button class="qty-btn inc" data-i="${idx}">+</button>
        <button class="qty-btn remove" data-i="${idx}" title="Hapus">✕</button>
      </div>
    `;
    cartItemsEl.appendChild(el);
  });

  const subtotal = cart.reduce((s, it) => s + (Number(it.price) * (it.qty || 1)), 0);
  cartSubtotalEl.textContent = rupiah(subtotal);

  // attach controls
  $$('.qty-btn.dec').forEach(b => b.addEventListener('click', (e) => {
    const i = Number(e.currentTarget.dataset.i);
    if (cart[i].qty > 1) cart[i].qty--;
    else cart.splice(i,1);
    saveCart();
  }));
  $$('.qty-btn.inc').forEach(b => b.addEventListener('click', (e) => {
    const i = Number(e.currentTarget.dataset.i);
    cart[i].qty = (cart[i].qty || 1) + 1;
    saveCart();
  }));
  $$('.qty-btn.remove').forEach(b => b.addEventListener('click', (e) => {
    const i = Number(e.currentTarget.dataset.i);
    cart.splice(i,1);
    saveCart();
    toast('Produk dihapus dari keranjang');
  }));
}

// Add to cart
function handleAddToCart(name, price, image) {
  const existing = cart.find(i => i.name === name && i.price == price);
  if (existing) {
    existing.qty = (existing.qty || 1) + 1;
  } else {
    cart.push({ name, price: Number(price), qty: 1, image });
  }
  saveCart();
  toast('Ditambahkan ke keranjang');
  // small animate cart icon
  if (window.gsap) gsap.fromTo('#cartBtn', { scale: 0.9 }, { scale: 1.06, duration: 0.18, yoyo: true, repeat: 1 });
}

// Attach product buttons
function attachProductButtons() {
  $$('.add-to-cart').forEach(btn => {
    if (btn._attached) return;
    btn._attached = true;
    btn.addEventListener('click', (e) => {
      const name = e.currentTarget.dataset.name;
      const price = e.currentTarget.dataset.price;
      const img = e.currentTarget.closest('.product-card')?.querySelector('img')?.src || '';
      handleAddToCart(name, price, img);
      // animate button
      if (window.gsap) gsap.fromTo(e.currentTarget, { scale: 0.98 }, { scale:1, duration: 0.18 });
    });
  });

  // detail buttons
  $$('.detail-btn').forEach(btn => {
    if (btn._attachedDetail) return;
    btn._attachedDetail = true;
    btn.addEventListener('click', (e) => {
      const name = e.currentTarget.dataset.name;
      const price = e.currentTarget.dataset.price;
      toast(`${name} • ${rupiah(price)}`);
    });
  });
}

// Cart Sidebar open/close
function openCart() {
  cartSidebar.classList.add('open');
  overlay.classList.add('show');
  cartSidebar.setAttribute('aria-hidden', 'false');
  overlay.setAttribute('aria-hidden', 'false');
  // GSAP slide
  if (window.gsap) {
    gsap.fromTo(cartSidebar, { x: 200 }, { x: 0, duration: 0.36, ease: 'power3.out' });
  }
}
function closeCart() {
  cartSidebar.classList.remove('open');
  overlay.classList.remove('show');
  cartSidebar.setAttribute('aria-hidden', 'true');
  overlay.setAttribute('aria-hidden', 'true');
}

cartBtn && cartBtn.addEventListener('click', () => {
  updateCartUI();
  openCart();
});
closeCartBtn && closeCartBtn.addEventListener('click', closeCart);
overlay && overlay.addEventListener('click', () => {
  closeCart();
  closeAuth();
});

// Checkout form submit
const checkoutForm = $('#checkoutForm');
checkoutForm && checkoutForm.addEventListener('submit', (e) => {
  e.preventDefault();
  // Very simple validation
  const fd = new FormData(checkoutForm);
  const name = fd.get('name'), address = fd.get('address'), phone = fd.get('phone');
  if (!name || !address || !phone) {
    toast('Lengkapi data pengiriman');
    return;
  }
  // Simulate checkout
  toast('Checkout berhasil! Pesanan akan diproses.');
  cart = [];
  saveCart();
  closeCart();
});

// Auth modal (login/register simulated)
function openAuth() {
  authModal.classList.add('show');
  overlay.classList.add('show');
  authModal.setAttribute('aria-hidden', 'false');
  overlay.setAttribute('aria-hidden', 'false');
  if (window.gsap) gsap.fromTo('.modal-content', { y: 40, autoAlpha: 0 }, { y:0, autoAlpha:1, duration:0.36, ease:'power3.out' });
}
function closeAuth() {
  authModal.classList.remove('show');
  overlay.classList.remove('show');
  authModal.setAttribute('aria-hidden', 'true');
  overlay.setAttribute('aria-hidden', 'true');
}
loginBtn && loginBtn.addEventListener('click', openAuth);
closeAuthBtn && closeAuthBtn.addEventListener('click', closeAuth);

// auth tabs
tabs.forEach(t => t.addEventListener('click', (e) => {
  tabs.forEach(x => x.classList.remove('active'));
  e.currentTarget.classList.add('active');
  const tab = e.currentTarget.dataset.tab;
  authForms.forEach(f => f.classList.toggle('active', f.dataset.form === tab));
}));

// handle login & register Simulator
const loginForm = $('#loginForm');
const registerForm = $('#registerForm');
loginForm && loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(loginForm);
  const id = fd.get('identifier'), pw = fd.get('password');
  const user = JSON.parse(localStorage.getItem('user_demo') || 'null');
  if (user && (user.identifier === id) && user.password === pw) {
    toast('Berhasil masuk. Selamat datang, ' + (user.name || 'pengguna') + '!');
    closeAuth();
  } else {
    toast('Email/WA atau password salah (demo).');
  }
});
registerForm && registerForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(registerForm);
  const name = fd.get('name'), id = fd.get('identifier'), pw = fd.get('password');
  localStorage.setItem('user_demo', JSON.stringify({ name, identifier: id, password: pw }));
  toast('Akun dibuat. Silakan masuk.');
  // switch to login tab
  tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === 'login'));
  authForms.forEach(f => f.classList.toggle('active', f.dataset.form === 'login'));
});

// Search filter
searchInput && searchInput.addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  $$('.product-card').forEach(card => {
    const txt = (card.querySelector('h3')?.textContent || '').toLowerCase();
    card.style.display = txt.includes(q) ? 'flex' : 'none';
  });
});

// Contact form demo
const contactForm = $('#contactForm');
contactForm && contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(contactForm);
  const name = fd.get('name');
  toast(`Terima kasih ${name}, pesan telah terkirim.`);
  contactForm.reset();
});

attachProductButtons();
updateCartUI();

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeCart(); closeAuth();
  }
});

