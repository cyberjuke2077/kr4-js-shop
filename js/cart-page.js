function renderCartTotals(container, cart) {
  const { subtotal, discount, total } = getCartTotals(cart);
  container.querySelector('[data-subtotal]').textContent = formatPrice(subtotal);
  container.querySelector('[data-discount]').textContent = `−${formatPrice(discount)}`;
  container.querySelector('[data-discount-row]').hidden = discount === 0;
  container.querySelector('[data-total]').textContent = formatPrice(total);
}

function createCartButton(action, label, title, className) {
  const button = createNode('button', className, label);
  button.type = 'button';
  button.dataset.cartAction = action;
  button.setAttribute('aria-label', title);
  return button;
}

function createCartRow({ product, quantity, lineTotal }) {
  const row = createNode('li', 'cart-item');
  row.dataset.cartId = product.id;

  const title = createNode('a', 'cart-item__title', product.title);
  title.href = getProductUrl(product);
  const details = createNode('div', 'cart-item__details');
  details.append(title, createNode('p', 'cart-item__unit-price', `${formatPrice(product.price)} за шт.`));

  const minus = createCartButton('decrement', '−', `Уменьшить количество: ${product.title}`, 'quantity__button');
  const plus = createCartButton('increment', '+', `Увеличить количество: ${product.title}`, 'quantity__button');
  minus.disabled = quantity <= 1;
  plus.disabled = quantity >= MAX_QUANTITY;
  const controls = createNode('div', 'quantity');
  controls.append(minus, createNode('span', 'quantity__count', quantity), plus);

  const remove = createCartButton('remove', 'Удалить', `Удалить: ${product.title}`, 'text-button');
  const actions = createNode('div', 'cart-item__actions');
  actions.append(controls, createNode('strong', 'cart-item__total', formatPrice(lineTotal)), remove);
  row.append(createProductImage(product, 'cart-item__image', '96px'), details, actions);
  return row;
}

function initPromo(form) {
  const input = form.elements.namedItem('code');
  const feedback = document.querySelector('#promo-feedback');
  const remove = document.querySelector('#promo-remove');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const error = applyCartPromo(input.value);
    if (error) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    feedback.textContent = error;
    if (!error) input.value = '';
  });
  input.addEventListener('input', () => {
    input.removeAttribute('aria-invalid');
    feedback.textContent = '';
  });
  remove.addEventListener('click', () => {
    feedback.textContent = clearCartPromo();
    input.focus();
  });
}

function renderCartPage(content, list, state) {
  const empty = document.querySelector('#cart-empty');
  const hasItems = state.items.length > 0;
  const focused = list.contains(document.activeElement) ? document.activeElement : null;
  const previousRow = focused?.closest('[data-cart-id]');
  content.hidden = !hasItems;
  empty.hidden = hasItems;
  list.replaceChildren(...getCartLines(state).map(createCartRow));
  renderCartTotals(document.querySelector('#cart-totals'), state);
  document.querySelector('#promo-applied').hidden = !state.promo;

  if (previousRow) {
    const row = list.querySelector(`[data-cart-id="${previousRow.dataset.cartId}"]`);
    const sameButton = row?.querySelector(`button[data-cart-action="${focused.dataset.cartAction}"]:enabled`);
    const next = sameButton || row?.querySelector('button:enabled')
      || list.querySelector('button:enabled') || empty.querySelector('a');
    next.focus({ preventScroll: true });
  }
}

function initCartPage(content) {
  const list = document.querySelector('#cart-items');
  const feedback = document.querySelector('#cart-feedback');
  const updateQuantity = {
    increment: (quantity) => quantity + 1,
    decrement: (quantity) => Math.max(1, quantity - 1),
    remove: () => 0,
  };
  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-cart-action]');
    if (!button) return;
    const row = button.closest('[data-cart-id]');
    feedback.textContent = updateCartQuantity(Number(row.dataset.cartId), updateQuantity[button.dataset.cartAction]);
  });
  initPromo(document.querySelector('#promo-form'));
  watchCart((state) => renderCartPage(content, list, state));
}

function renderOrderSummary(summary, cart) {
  const hasItems = cart.items.length > 0;
  summary.hidden = !hasItems;
  document.querySelector('#order-empty').hidden = hasItems;
  const rows = getCartLines(cart).map(({ product, quantity, lineTotal }) => {
    const row = createNode('li', 'order-items__row');
    row.append(createNode('span', '', `${product.title} × ${quantity}`), createNode('strong', '', formatPrice(lineTotal)));
    return row;
  });
  document.querySelector('#order-items').replaceChildren(...rows);
  renderCartTotals(document.querySelector('#order-totals'), cart);
}

const cartContent = document.querySelector('#cart-content');
const orderSummary = document.querySelector('#order-summary');
if (cartContent) initCartPage(cartContent);
if (orderSummary) watchCart((cart) => renderOrderSummary(orderSummary, cart));
