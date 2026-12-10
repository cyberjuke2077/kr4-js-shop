const priceFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
});

function formatPrice(price) {
  return priceFormatter.format(price);
}

function createNode(tag, classNames = '', value = '') {
  const node = document.createElement(tag);
  if (classNames) node.classList.add(...classNames.split(' '));
  node.textContent = value;
  return node;
}

function getProductUrl(product) {
  return `product.html?id=${product.id}`;
}

function createProductImage(product, className, sizes, loading = 'lazy') {
  const image = createNode('img', className);
  const base = `images/${product.image}`;
  image.src = `${base}-small.jpg`;
  image.srcset = `${base}-small.jpg 480w, ${base}.jpg 1000w`;
  image.sizes = sizes;
  image.alt = product.alt;
  image.width = 480;
  image.height = 360;
  image.loading = loading;
  return image;
}

function renderProductPrice(container, product) {
  container.textContent = formatPrice(product.price);
  if (product.oldPrice) {
    container.append(createNode('s', 'old-price', formatPrice(product.oldPrice)));
  }
}

function createProductActions(product, { compare = true, favorite = false } = {}) {
  const actions = createNode('div', 'product-actions');
  actions.dataset.productActions = '';
  const buttons = createNode('div', 'product-actions__buttons');
  const button = createNode('button', 'button button--primary', 'В корзину');
  button.type = 'button';
  button.dataset.addProduct = product.id;
  button.setAttribute('aria-label', `В корзину: ${product.title}`);
  button.disabled = !product.isAvailable;

  const feedback = createNode('p', 'product-actions__status');
  feedback.setAttribute('role', 'status');
  buttons.append(button);
  if (compare) buttons.append(createComparisonButton(product));
  if (favorite) buttons.append(createFavoriteButton(product));
  actions.append(buttons, feedback);
  return actions;
}

function handleAddToCart(event) {
  const button = event.target.closest('[data-add-product]');
  if (!button || button.disabled) return;

  const error = updateCartQuantity(Number(button.dataset.addProduct), (quantity) => quantity + 1);
  const feedback = button.closest('[data-product-actions]').querySelector('[role="status"]');
  feedback.textContent = error || 'Товар в корзине';
  feedback.classList.toggle('form-message--error', Boolean(error));
}

function updateCounter(counter, value) {
  const label = String(value);
  if (counter.textContent === label) return;
  counter.textContent = label;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  counter.getAnimations().forEach((animation) => animation.cancel());
  counter.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }],
    { duration: 230, easing: 'ease-out' },
  );
}

function initSiteMenu() {
  const header = document.querySelector('.site-header');
  const menu = document.querySelector('#site-menu');
  const toggle = document.querySelector('#menu-toggle');
  const desktop = window.matchMedia('(min-width: 64rem)');

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    menu.hidden = !desktop.matches && !open;
  }

  function syncLayout() {
    const focused = document.activeElement;
    toggle.hidden = desktop.matches;
    setOpen(!desktop.matches && menu.contains(focused));
    if (desktop.matches && focused === toggle) menu.querySelector('a').focus();
  }

  toggle.addEventListener('click', () => setOpen(menu.hidden));
  header.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (!header.contains(event.target) && toggle.getAttribute('aria-expanded') === 'true') setOpen(false);
  });
  desktop.addEventListener('change', syncLayout);
  syncLayout();
}

const cartCount = document.querySelector('[data-cart-count]');
watchCart((cart) => {
  updateCounter(cartCount, getCartTotals(cart).quantity);
});
document.addEventListener('click', handleAddToCart);
initSiteMenu();
