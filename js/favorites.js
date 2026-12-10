const FAVORITES_KEY = 'shopproject.kr4.favorites';

function readFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY));
    if (Array.isArray(saved)) return [...new Set(saved.filter((id) => findProduct(id)))];
  } catch (error) {
    console.warn('Не удалось прочитать избранное Порт и Пиксель.', error);
  }
  return [];
}

function createFavoriteButton(product) {
  const button = createNode('button', 'favorite-toggle');
  button.type = 'button';
  button.dataset.favoriteId = product.id;
  button.setAttribute('aria-label', `Избранное: ${product.title}`);
  button.setAttribute('aria-pressed', String(readFavorites().includes(product.id)));
  button.title = 'Избранное';
  button.append(createIcon('heart'));
  return button;
}

function renderFavoriteProducts(grid, ids) {
  const empty = document.querySelector('#favorites-empty');
  const focused = document.activeElement;
  const buttons = [...grid.querySelectorAll('.favorite-toggle')];
  const previousIndex = buttons.indexOf(focused);
  empty.hidden = ids.length > 0;
  renderProductCards(grid, ids.map(findProduct), 'h2');

  if (previousIndex >= 0) {
    const remaining = grid.querySelectorAll('.favorite-toggle');
    const next = remaining[Math.min(previousIndex, remaining.length - 1)] || empty.querySelector('a');
    next.focus({ preventScroll: true });
  }
}

function renderFavorites(ids) {
  const counter = document.querySelector('[data-favorite-count]');
  counter.hidden = ids.length === 0;
  updateCounter(counter, ids.length);
  for (const button of document.querySelectorAll('.favorite-toggle')) {
    button.setAttribute('aria-pressed', String(ids.includes(Number(button.dataset.favoriteId))));
  }
  const grid = document.querySelector('#favorites-grid');
  if (grid) renderFavoriteProducts(grid, ids);
}

function saveFavorites(ids) {
  try {
    if (ids.length > 0) localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
    else localStorage.removeItem(FAVORITES_KEY);
  } catch (error) {
    console.warn('Не удалось сохранить избранное Порт и Пиксель.', error);
    return 'Не удалось сохранить избранное.';
  }
  renderFavorites(ids);
  return '';
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('.favorite-toggle');
  if (!button) return;
  const id = Number(button.dataset.favoriteId);
  if (!findProduct(id)) return;

  const ids = readFavorites();
  const selected = ids.includes(id);
  const feedback = document.querySelector('#favorites-status')
    || button.closest('[data-product-actions], .product-card')?.querySelector('[role="status"]');
  const error = saveFavorites(selected ? ids.filter((entry) => entry !== id) : [...ids, id]);
  if (!error) pulse(button.querySelector('.shop-icon'));
  if (feedback) {
    feedback.textContent = error || (selected ? 'Убрано из избранного.' : 'Сохранено в избранном.');
    feedback.classList.toggle('form-message--error', Boolean(error));
  }
});

window.addEventListener('storage', (event) => {
  if (event.key === FAVORITES_KEY || event.key === null) renderFavorites(readFavorites());
});
document.addEventListener('DOMContentLoaded', () => renderFavorites(readFavorites()), { once: true });
