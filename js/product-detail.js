// ==========================================================================
// PÁGINA DE DETALHES DO PRODUTO (PRODUTO.HTML)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('product-detail-container');
  const relatedGrid = document.getElementById('related-products-grid');
  if (!container || !window.PRODUCTS) return;

  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');
  const product = window.PRODUCTS.find((p) => p.id === productId) || window.PRODUCTS[0];

  document.title = `${product.name} | Timão Store`;

  const breadcrumbName = document.getElementById('breadcrumb-product-name');
  if (breadcrumbName) breadcrumbName.textContent = product.name;

  let selectedSize = product.sizes.includes('G') ? 'G' : product.sizes[0];
  let quantity = 1;

  const pixPrice = product.price * 0.95;
  const installmentPrice = product.price / 6;

  const thumbsHtml = product.gallery
    .map(
      (src, index) => `
      <button type="button" class="detail-thumb-btn ${index === 0 ? 'active' : ''}" data-thumb-src="${src}" aria-label="Miniatura ${index + 1}">
        <img src="${src}" alt="${product.name} - vista ${index + 1}">
      </button>
    `
    )
    .join('');

  const sizesHtml = product.sizes
    .map(
      (size) => `
      <button type="button" class="size-btn ${size === selectedSize ? 'active' : ''}" data-size="${size}">${size}</button>
    `
    )
    .join('');

  const specsRows = Object.entries(product.specs)
    .map(([key, val]) => `<tr><th>${key}</th><td>${val}</td></tr>`)
    .join('');

  const reviewsHtml = product.reviews
    .map(
      (rev) => `
      <div class="review-card">
        <div class="review-header">
          <strong>${rev.author}</strong>
          <span style="color:#71717A;">${rev.date}</span>
        </div>
        <div class="stars" style="margin-bottom:6px;">${'★'.repeat(rev.stars)}</div>
        <p style="font-size:0.9rem; color:#3F3F46;">${rev.comment}</p>
      </div>
    `
    )
    .join('');

  container.innerHTML = `
    <div class="product-detail-grid">
      <!-- Galeria -->
      <div class="detail-gallery">
        <div class="detail-main-stage">
          <span class="product-badge ${product.badgeStyle === 'black' ? 'badge-black' : ''}">${product.badge}</span>
          <img id="detail-main-img" src="${product.image}" alt="${product.name}">
          <div id="custom-jersey-preview" class="custom-jersey-preview">
            <div class="custom-preview-label">Prévia Personalização</div>
            <div id="preview-name" class="custom-preview-name">CORINTHIANS</div>
            <div id="preview-num" class="custom-preview-num">10</div>
          </div>
        </div>
        <div class="detail-thumbs">
          ${thumbsHtml}
        </div>
      </div>

      <!-- Informações e Compra -->
      <div class="detail-info">
        <div class="detail-info-top">
          <span class="detail-tag ${product.badgeStyle === 'red' ? 'tag-red' : ''}">${product.category}</span>
          <span class="detail-sku">SKU: ${product.sku}</span>
        </div>

        <h1 class="detail-title">${product.name}</h1>

        <div class="detail-rating-row">
          <span class="stars">★★★★★</span>
          <strong>${product.rating.toFixed(1)}</strong>
          <span>(${product.reviewsCount} avaliações da Fiel)</span>
        </div>

        <div class="detail-price-box">
          ${product.oldPrice ? `<div class="detail-price-old">${window.formatBRL(product.oldPrice)}</div>` : ''}
          <div class="detail-price-main">${window.formatBRL(product.price)}</div>
          <div class="detail-price-pix">
            <strong>${window.formatBRL(pixPrice)}</strong> à vista no PIX (5% de desconto) ou em até <strong>6x de ${window.formatBRL(installmentPrice)}</strong> sem juros
          </div>
        </div>

        <p class="detail-short-desc">${product.shortDesc}</p>

        <!-- Seletor de Tamanho -->
        <div class="option-block">
          <div class="option-header">
            <span class="option-label">Tamanho: <strong id="selected-size-label" class="text-red">${selectedSize}</strong></span>
            <button type="button" id="open-size-guide" class="size-guide-link">Tabela de Medidas</button>
          </div>
          <div class="size-grid">
            ${sizesHtml}
          </div>
        </div>

        <!-- Personalização Opcional -->
        <div class="personalization-box">
          <span class="option-label">Personalize seu Manto (Grátis)</span>
          <div class="personalization-grid">
            <div>
              <label for="custom-name-input" class="sr-only">Nome na camisa</label>
              <input id="custom-name-input" type="text" maxlength="14" class="text-input" placeholder="Nome (ex: GARRO)">
            </div>
            <div>
              <label for="custom-number-input" class="sr-only">Número na camisa</label>
              <input id="custom-number-input" type="text" maxlength="2" class="text-input" placeholder="Nº (ex: 10)">
            </div>
          </div>
        </div>

        <!-- Quantidade e Botões -->
        <div class="buy-row">
          <div class="qty-stepper" aria-label="Quantidade">
            <button type="button" id="qty-dec" aria-label="Diminuir">-</button>
            <span id="qty-value">1</span>
            <button type="button" id="qty-inc" aria-label="Aumentar">+</button>
          </div>
          <button type="button" id="add-to-cart-btn" class="btn btn-primary btn-full">Adicionar ao Carrinho</button>
        </div>

        <button type="button" id="buy-now-btn" class="btn btn-black btn-full">Comprar Agora</button>

        <div class="detail-trust">
          <div><strong>✓</strong> Produto Oficial Licenciado</div>
          <div><strong>✓</strong> Frete Grátis acima de R$ 299,90</div>
          <div><strong>✓</strong> Primeira Troca Gratuita (30 dias)</div>
          <div><strong>✓</strong> Envio Imediato para todo Brasil</div>
        </div>
      </div>
    </div>

    <!-- Abas: Descrição, Especificações e Avaliações -->
    <div class="detail-tabs-section">
      <div class="tab-buttons" role="tablist">
        <button type="button" class="tab-btn active" data-tab="desc">Descrição</button>
        <button type="button" class="tab-btn" data-tab="specs">Ficha Técnica</button>
        <button type="button" class="tab-btn" data-tab="reviews">Avaliações (${product.reviews.length})</button>
      </div>

      <div id="tab-desc" class="tab-panel active">
        <h3 style="font-family:var(--font-display); font-size:1.6rem; margin-bottom:10px;">Sobre o Manto</h3>
        <p style="color:#3F3F46; line-height:1.75;">${product.description}</p>
      </div>

      <div id="tab-specs" class="tab-panel">
        <table class="specs-table">
          <tbody>${specsRows}</tbody>
        </table>
      </div>

      <div id="tab-reviews" class="tab-panel">
        <div class="reviews-list">${reviewsHtml}</div>
      </div>
    </div>
  `;

  // Troca de Miniaturas
  const mainImg = document.getElementById('detail-main-img');
  document.querySelectorAll('.detail-thumb-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.detail-thumb-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (mainImg) mainImg.src = btn.getAttribute('data-thumb-src');
    });
  });

  // Troca de Tamanho
  const sizeLabel = document.getElementById('selected-size-label');
  document.querySelectorAll('.size-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedSize = btn.getAttribute('data-size');
      document.querySelectorAll('.size-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (sizeLabel) sizeLabel.textContent = selectedSize;
    });
  });

  // Preview de Personalização em tempo real
  const nameInput = document.getElementById('custom-name-input');
  const numInput = document.getElementById('custom-number-input');
  const previewBox = document.getElementById('custom-jersey-preview');
  const previewName = document.getElementById('preview-name');
  const previewNum = document.getElementById('preview-num');

  function updateCustomPreview() {
    const nVal = nameInput.value.trim().toUpperCase();
    const numVal = numInput.value.replace(/\D/g, '');
    numInput.value = numVal;

    if (nVal || numVal) {
      previewBox.classList.add('visible');
      previewName.textContent = nVal || 'TIMÃO';
      previewNum.textContent = numVal || '00';
    } else {
      previewBox.classList.remove('visible');
    }
  }

  nameInput?.addEventListener('input', updateCustomPreview);
  numInput?.addEventListener('input', updateCustomPreview);

  // Quantidade
  const qtyValue = document.getElementById('qty-value');
  document.getElementById('qty-dec')?.addEventListener('click', () => {
    if (quantity > 1) {
      quantity--;
      qtyValue.textContent = quantity;
    }
  });
  document.getElementById('qty-inc')?.addEventListener('click', () => {
    if (quantity < 10) {
      quantity++;
      qtyValue.textContent = quantity;
    }
  });

  // Adicionar ao Carrinho / Comprar Agora
  function addCurrentProduct() {
    window.TimaoCart.add(
      product.id,
      selectedSize,
      quantity,
      nameInput?.value || '',
      numInput?.value || ''
    );
    window.TimaoCart.openDrawer();
  }

  document.getElementById('add-to-cart-btn')?.addEventListener('click', addCurrentProduct);
  document.getElementById('buy-now-btn')?.addEventListener('click', addCurrentProduct);

  // Abas
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${target}`)?.classList.add('active');
    });
  });

  // Modal Tabela de Medidas
  const sizeModal = document.getElementById('size-guide-modal');
  document.getElementById('open-size-guide')?.addEventListener('click', () => {
    sizeModal?.classList.add('open');
  });
  document.getElementById('close-size-guide')?.addEventListener('click', () => {
    sizeModal?.classList.remove('open');
  });
  sizeModal?.addEventListener('click', (e) => {
    if (e.target === sizeModal) sizeModal.classList.remove('open');
  });

  // Produtos Relacionados
  if (relatedGrid) {
    const related = window.PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);
    relatedGrid.innerHTML = related.map(window.renderProductCard).join('');
  }
});
