// ==========================================================================
// PÁGINA INICIAL (INDEX.HTML) — RENDERIZAÇÃO DOS DESTAQUES
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  const featuredContainer = document.getElementById('featured-products-grid');
  if (!featuredContainer || !window.PRODUCTS) return;

  const featured = window.PRODUCTS.filter((p) => p.featured).slice(0, 4);
  featuredContainer.innerHTML = featured.map(window.renderProductCard).join('');
});
