// ==========================================================================
// CARRINHO, COMPONENTES COMPARTILHADOS & UTILITÁRIOS — TIMÃO STORE
// ==========================================================================

(function () {
  const STORAGE_KEY = 'timao_store_cart_v1';
  const FREE_SHIPPING_THRESHOLD = 299.90;

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }

  // Toast Notification
  window.showToast = function (message) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 2800);
  };

  // Renderiza Card de Produto reutilizável (Home, Listagem e Relacionados)
  window.renderProductCard = function (product) {
    const pixPrice = product.price * 0.95;
    const badgeClass = product.badgeStyle === 'black' ? 'product-badge badge-black' : 'product-badge';
    const oldPriceHtml = product.oldPrice
      ? `<span class="price-old">${window.formatBRL(product.oldPrice)}</span>`
      : '';

    return `
      <article class="product-card">
        <a href="produto.html?id=${encodeURIComponent(product.id)}" class="product-thumb" aria-label="Ver detalhes de ${product.name}">
          <span class="${badgeClass}">${product.badge}</span>
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </a>
        <div class="product-body">
          <span class="product-category">${product.category}</span>
          <h3 class="product-title">
            <a href="produto.html?id=${encodeURIComponent(product.id)}">${product.name}</a>
          </h3>
          <div class="product-rating">
            <span class="stars" aria-label="${product.rating} de 5 estrelas">★★★★★</span>
            <span>${product.rating.toFixed(1)} (${product.reviewsCount})</span>
          </div>
          <div class="product-pricing">
            <div>
              ${oldPriceHtml}
              <span class="price-current">${window.formatBRL(product.price)}</span>
            </div>
            <span class="price-pix">ou <strong>${window.formatBRL(pixPrice)}</strong> no PIX (5% OFF)</span>
          </div>
          <div class="product-actions">
            <a href="produto.html?id=${encodeURIComponent(product.id)}" class="btn btn-black btn-sm">Ver Detalhes</a>
            <button type="button" class="btn btn-primary btn-sm" data-quick-add="${product.id}" title="Adicionar tamanho G ao carrinho">+ Carrinho</button>
          </div>
        </div>
      </article>
    `;
  };

  // Gerenciador Global do Carrinho
  const Cart = {
    items: loadCart(),

    add(productId, size = 'G', qty = 1, customName = '', customNumber = '') {
      const product = window.PRODUCTS.find((p) => p.id === productId);
      if (!product) return;

      const cleanName = customName.trim().toUpperCase();
      const cleanNumber = customNumber.trim();
      const key = `${productId}__${size}__${cleanName}__${cleanNumber}`;

      const existing = this.items.find((item) => item.key === key);
      if (existing) {
        existing.qty += qty;
      } else {
        this.items.push({
          key,
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          size,
          qty,
          customName: cleanName,
          customNumber: cleanNumber
        });
      }
      saveCart(this.items);
      this.render();
      window.showToast(`"${product.name}" (Tam. ${size}) adicionado ao carrinho!`);
    },

    updateQty(key, delta) {
      const item = this.items.find((i) => i.key === key);
      if (!item) return;
      item.qty += delta;
      if (item.qty <= 0) {
        this.items = this.items.filter((i) => i.key !== key);
      }
      saveCart(this.items);
      this.render();
    },

    remove(key) {
      this.items = this.items.filter((i) => i.key !== key);
      saveCart(this.items);
      this.render();
    },

    clear() {
      this.items = [];
      saveCart(this.items);
      this.render();
    },

    getCount() {
      return this.items.reduce((sum, item) => sum + item.qty, 0);
    },

    getSubtotal() {
      return this.items.reduce((sum, item) => sum + item.price * item.qty, 0);
    },

    openDrawer() {
      document.getElementById('cart-backdrop')?.classList.add('open');
      document.getElementById('cart-drawer')?.classList.add('open');
      document.body.style.overflow = 'hidden';
    },

    closeDrawer() {
      document.getElementById('cart-backdrop')?.classList.remove('open');
      document.getElementById('cart-drawer')?.classList.remove('open');
      document.body.style.overflow = '';
    },

    render() {
      const count = this.getCount();
      document.querySelectorAll('[data-cart-count]').forEach((el) => {
        el.textContent = count;
      });

      const listEl = document.getElementById('cart-items-list');
      const footerEl = document.getElementById('cart-footer');
      const shippingEl = document.getElementById('cart-shipping-info');
      if (!listEl || !footerEl || !shippingEl) return;

      const subtotal = this.getSubtotal();
      const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
      const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

      shippingEl.innerHTML = remaining > 0
        ? `Faltam <strong>${window.formatBRL(remaining)}</strong> para ganhar <strong>Frete Grátis</strong>
           <div class="progress-track"><div class="progress-fill" style="width:${progressPct}%"></div></div>`
        : `<strong class="text-red">Parabéns!</strong> Você garantiu <strong>Frete Grátis</strong> para todo o Brasil!
           <div class="progress-track"><div class="progress-fill" style="width:100%"></div></div>`;

      if (this.items.length === 0) {
        listEl.innerHTML = `
          <div style="text-align:center; padding: 48px 16px;">
            <p style="font-weight:700; font-size:1.05rem; margin-bottom:8px;">Seu carrinho está vazio</p>
            <p style="color:#71717A; font-size:0.86rem; margin-bottom:20px;">Escolha o seu manto do Timão para entrar em campo.</p>
            <a href="produtos.html" class="btn btn-primary btn-sm">Ver Camisetas</a>
          </div>
        `;
        footerEl.style.display = 'none';
        return;
      }

      footerEl.style.display = 'block';
      listEl.innerHTML = this.items
        .map((item) => {
          const customLabel =
            item.customName || item.customNumber
              ? ` | Personalizada: ${item.customName || '-'} #${item.customNumber || '-'}`
              : '';
          return `
            <div class="cart-item">
              <img src="${item.image}" alt="${item.name}" class="cart-item-img">
              <div class="cart-item-info">
                <h4>${item.name}</h4>
                <div class="cart-item-meta">Tamanho: <strong>${item.size}</strong>${customLabel}</div>
                <div class="cart-item-bottom">
                  <div class="mini-qty">
                    <button type="button" data-cart-dec="${item.key}" aria-label="Diminuir quantidade">-</button>
                    <span>${item.qty}</span>
                    <button type="button" data-cart-inc="${item.key}" aria-label="Aumentar quantidade">+</button>
                  </div>
                  <strong>${window.formatBRL(item.price * item.qty)}</strong>
                  <button type="button" class="remove-item-btn" data-cart-remove="${item.key}">Remover</button>
                </div>
              </div>
            </div>
          `;
        })
        .join('');

      const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 24.90;
      const total = subtotal + shippingCost;
      const pixTotal = total * 0.95;

      footerEl.innerHTML = `
        <div class="cart-summary-row">
          <span>Subtotal</span>
          <span>${window.formatBRL(subtotal)}</span>
        </div>
        <div class="cart-summary-row">
          <span>Frete</span>
          <span>${shippingCost === 0 ? '<strong class="text-red">GRÁTIS</strong>' : window.formatBRL(shippingCost)}</span>
        </div>
        <div class="cart-summary-total">
          <span>Total</span>
          <span>${window.formatBRL(total)}</span>
        </div>
        <p style="font-size:0.78rem; color:#3F3F46; margin-bottom:14px;">
          No PIX: <strong class="text-red">${window.formatBRL(pixTotal)}</strong> (5% de desconto)
        </p>
        <button type="button" id="checkout-btn" class="btn btn-primary btn-full">Finalizar Pedido</button>
      `;
    }
  };

  window.TimaoCart = Cart;

  function injectCartUI() {
    if (document.getElementById('cart-drawer')) return;
    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <div id="cart-backdrop" class="drawer-backdrop"></div>
      <aside id="cart-drawer" class="cart-drawer" aria-label="Carrinho de compras">
        <div class="cart-header">
          <h2>Seu Carrinho</h2>
          <button type="button" id="close-cart-btn" class="close-btn" aria-label="Fechar carrinho">&times;</button>
        </div>
        <div id="cart-shipping-info" class="shipping-progress"></div>
        <div id="cart-items-list" class="cart-items"></div>
        <div id="cart-footer" class="cart-footer"></div>
      </aside>

      <div id="checkout-modal" class="modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
        <div class="modal-card">
          <div class="modal-header">
            <h3 id="checkout-title">Pedido Confirmado!</h3>
            <button type="button" id="close-checkout-modal" class="close-btn" aria-label="Fechar">&times;</button>
          </div>
          <div class="modal-body" id="checkout-modal-body"></div>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper);
  }

  function updateActiveNavLink() {
    const links = document.querySelectorAll('#main-nav .nav-link');
    if (!links.length) return;

    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('categoria');
    const id = params.get('id');

    links.forEach((link) => link.classList.remove('active'));

    if (currentPath === 'index.html' || currentPath === '') {
      links[0]?.classList.add('active');
    } else if (currentPath === 'produtos.html') {
      if (cat === 'retro') {
        links[2]?.classList.add('active');
      } else {
        links[1]?.classList.add('active');
      }
    } else if (currentPath === 'produto.html') {
      if (id === 'camisa-corinthians-titular-2026' || !id) {
        links[3]?.classList.add('active');
      } else {
        links[1]?.classList.add('active');
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    injectCartUI();
    updateActiveNavLink();
    Cart.render();

    // Mobile nav toggle
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mainNav = document.getElementById('main-nav');
    if (menuBtn && mainNav) {
      menuBtn.addEventListener('click', () => {
        mainNav.classList.toggle('open');
      });
    }

    // Global click delegation
    document.addEventListener('click', (e) => {
      const openCart = e.target.closest('[data-open-cart]');
      if (openCart) {
        Cart.openDrawer();
        return;
      }

      if (e.target.id === 'close-cart-btn' || e.target.id === 'cart-backdrop') {
        Cart.closeDrawer();
        return;
      }

      const quickAdd = e.target.closest('[data-quick-add]');
      if (quickAdd) {
        const id = quickAdd.getAttribute('data-quick-add');
        Cart.add(id, 'G', 1);
        Cart.openDrawer();
        return;
      }

      const decBtn = e.target.closest('[data-cart-dec]');
      if (decBtn) {
        Cart.updateQty(decBtn.getAttribute('data-cart-dec'), -1);
        return;
      }

      const incBtn = e.target.closest('[data-cart-inc]');
      if (incBtn) {
        Cart.updateQty(incBtn.getAttribute('data-cart-inc'), 1);
        return;
      }

      const removeBtn = e.target.closest('[data-cart-remove]');
      if (removeBtn) {
        Cart.remove(removeBtn.getAttribute('data-cart-remove'));
        return;
      }

      if (e.target.id === 'checkout-btn') {
        const orderNum = 'TIM-' + Math.floor(100000 + Math.random() * 900000);
        const total = Cart.getSubtotal();
        const modal = document.getElementById('checkout-modal');
        const body = document.getElementById('checkout-modal-body');
        if (modal && body) {
          body.innerHTML = `
            <p style="margin-bottom:12px;">Vai, Corinthians! Recebemos seu pedido <strong>#${orderNum}</strong> com sucesso.</p>
            <p style="font-size:0.9rem; color:#3F3F46; margin-bottom:20px;">
              Valor total dos produtos: <strong>${window.formatBRL(total)}</strong>.<br>
              Este é um ambiente demonstrativo de e-commerce — nenhum pagamento real foi cobrado.
            </p>
            <button type="button" id="finish-demo-order" class="btn btn-primary btn-full">Continuar Navegando</button>
          `;
          Cart.closeDrawer();
          Cart.clear();
          modal.classList.add('open');
        }
        return;
      }

      if (
        e.target.id === 'close-checkout-modal' ||
        e.target.id === 'finish-demo-order' ||
        e.target.id === 'checkout-modal'
      ) {
        document.getElementById('checkout-modal')?.classList.remove('open');
      }
    });
  });
})();
