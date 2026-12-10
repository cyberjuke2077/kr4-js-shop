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

function createProductActions(product) {
  const actions = createNode('div', 'product-actions');
  actions.dataset.productActions = '';
  const button = createNode('button', 'button button--primary', 'В корзину');
  button.type = 'button';
  button.dataset.addProduct = product.id;
  button.setAttribute('aria-label', `В корзину: ${product.title}`);
  button.disabled = !product.isAvailable;

  const feedback = createNode('p', 'product-actions__status');
  feedback.setAttribute('role', 'status');
  actions.append(button, feedback);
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

const cartCount = document.querySelector('[data-cart-count]');
watchCart((cart) => {
  cartCount.textContent = getCartTotals(cart).quantity;
});
document.addEventListener('click', handleAddToCart);
