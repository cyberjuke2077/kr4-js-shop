const priceFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
});
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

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
  image.height = product.imageHeight || 360;
  image.loading = loading;
  return image;
}

function renderProductPrice(container, product) {
  container.textContent = formatPrice(product.price);
  if (product.oldPrice > product.price) {
    container.prepend(createNode('span', 'visually-hidden', 'Цена со скидкой '));
    container.append(createNode('span', 'visually-hidden', ' Прежняя цена '),
      createNode('s', 'old-price', formatPrice(product.oldPrice)));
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
  button.prepend(createIcon('cart'));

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

  const id = Number(button.dataset.addProduct);
  const error = updateCartQuantity(id, (quantity) => quantity + 1);
  const feedback = button.closest('[data-product-actions]').querySelector('[role="status"]');
  feedback.classList.toggle('form-message--error', Boolean(error));
  feedback.textContent = error;
  if (error) return;

  const quantity = readCart().items.find((entry) => entry.id === id)?.quantity ?? 0;
  const link = createNode('a', '', 'Открыть корзину');
  link.href = 'cart.html';
  feedback.append(createIcon('check'), `В корзине ${quantity} шт. `, link);
  pulse(button.querySelector('.shop-icon'));
}

function pulse(element) {
  if (reducedMotion.matches || !element.isConnected) return;
  element.getAnimations().forEach((animation) => animation.cancel());
  element.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }],
    { duration: 300, easing: 'ease-out' },
  );
}

function updateCounter(counter, value) {
  const label = String(value);
  if (counter.textContent === label) return;
  counter.textContent = label;
  pulse(counter);
}

function dismissOnBackdrop(dialog) {
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const { top, right, bottom, left } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialog.close();
    }
  });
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
