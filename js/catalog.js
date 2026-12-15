// ==========================================================================
// PÁGINA DE LISTAGEM (PRODUTOS.HTML) — FILTROS, BUSCA & ORDENAÇÃO
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('catalog-grid');
  const resultsCount = document.getElementById('results-count');
  const searchInput = document.getElementById('catalog-search');
  const sortSelect = document.getElementById('catalog-sort');
  const filterPills = document.querySelectorAll('.filter-pill');

  if (!grid || !window.PRODUCTS) return;

  const urlParams = new URLSearchParams(window.location.search);
  let activeCategory = urlParams.get('categoria') || 'todas';
  let searchQuery = '';
  let sortBy = 'featured';

  // Sincroniza pill inicial com query string (?categoria=...)
  filterPills.forEach((pill) => {
    const cat = pill.getAttribute('data-category');
    pill.classList.toggle('active', cat === activeCategory);

    pill.addEventListener('click', () => {
      activeCategory = cat;
      filterPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      applyFilters();
    });
  });

  searchInput?.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    applyFilters();
  });

  sortSelect?.addEventListener('change', (e) => {
    sortBy = e.target.value;
    applyFilters();
  });

  function applyFilters() {
    let list = [...window.PRODUCTS];

    if (activeCategory !== 'todas') {
      list = list.filter((p) => p.categorySlug === activeCategory);
    }

    if (searchQuery) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery) ||
          p.category.toLowerCase().includes(searchQuery) ||
          p.shortDesc.toLowerCase().includes(searchQuery)
      );
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    } else {
      list.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    if (resultsCount) {
      resultsCount.textContent = `Exibindo ${list.length} ${list.length === 1 ? 'produto' : 'produtos'}`;
    }

    if (list.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>Nenhum manto encontrado</h3>
          <p>Tente buscar por outro termo ou limpar os filtros aplicados.</p>
          <button type="button" id="reset-filters-btn" class="btn btn-primary btn-sm">Ver Todas as Camisetas</button>
        </div>
      `;
      document.getElementById('reset-filters-btn')?.addEventListener('click', () => {
        activeCategory = 'todas';
        searchQuery = '';
        if (searchInput) searchInput.value = '';
        filterPills.forEach((p) => p.classList.toggle('active', p.getAttribute('data-category') === 'todas'));
        applyFilters();
      });
      return;
    }

    grid.innerHTML = list.map(window.renderProductCard).join('');
  }

  applyFilters();
});
