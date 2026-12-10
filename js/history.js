function isOrderItem(item) {
  return Number.isInteger(item?.id) && typeof item.title === 'string'
    && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= MAX_QUANTITY;
}

function readOrderHistory() {
  const { orders } = readShopState();
  if (!Array.isArray(orders)) return [];
  return orders.filter((order) => typeof order?.id === 'string'
    && Number.isSafeInteger(order.createdAt) && !Number.isNaN(new Date(order.createdAt).getTime())
    && Number.isSafeInteger(order.total) && order.total >= 0
    && Array.isArray(order.items))
    .map((order) => ({ ...order, items: order.items.filter(isOrderItem) }));
}

function saveOrder(cart) {
  const { total } = getCartTotals(cart);
  const createdAt = Date.now();
  const id = crypto.randomUUID?.() ?? `${createdAt}-${Math.random().toString(36).slice(2)}`;
  const items = getCartLines(cart).map(({ product, quantity }) => ({
    id: product.id,
    title: product.title,
    quantity,
  }));
  const order = { id, createdAt, total, items };
  return saveCart({ items: [], promo: '' }, [order, ...readOrderHistory()]);
}

const orderDateFormatter = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'long',
  timeStyle: 'short',
});

function createHistoryCard(order) {
  const card = createNode('li', 'history-card panel');
  const header = createNode('div', 'history-card__heading');
  const date = createNode('time', '', orderDateFormatter.format(order.createdAt));
  date.dateTime = new Date(order.createdAt).toISOString();
  header.append(date, createNode('strong', 'history-card__sum', formatPrice(order.total)));
  card.append(header);

  if (order.items.length === 0) {
    card.append(createNode('p', 'history-card__empty-items', 'Общая заявка'));
    return card;
  }

  const items = createNode('ul', 'history-card__items');
  for (const { title, quantity } of order.items) {
    items.append(createNode('li', '', `${title} × ${quantity}`));
  }

  const repeat = createNode('button', 'button button--secondary', 'Повторить');
  repeat.type = 'button';
  repeat.dataset.repeatOrder = order.id;
  repeat.setAttribute('aria-label', `Повторить заявку от ${date.textContent}`);
  const feedback = createNode('p', 'form-message history-card__feedback');
  feedback.setAttribute('role', 'status');
  card.append(items, repeat, feedback);
  return card;
}

function initOrderHistory(list) {
  const empty = document.querySelector('#history-empty');
  function render() {
    const orders = readOrderHistory();
    empty.hidden = orders.length > 0;
    list.replaceChildren(...orders.map(createHistoryCard));
  }

  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-repeat-order]');
    if (!button) return;
    const order = readOrderHistory().find((entry) => entry.id === button.dataset.repeatOrder);
    if (!order) {
      render();
      return;
    }

    const { added, skipped, error } = addCartItems(order.items, { allowPartial: true });
    const feedback = button.closest('.history-card').querySelector('[role="status"]');
    const skippedMessage = skipped > 0 ? ` Недоступных единиц пропущено: ${skipped}.` : '';
    feedback.textContent = error || `Добавлено в корзину: ${added}.${skippedMessage}`;
    feedback.classList.toggle('form-message--error', Boolean(error));
  });
  window.addEventListener('storage', (event) => {
    if (event.key === CART_KEY || event.key === null) render();
  });
  render();
}

const historyList = document.querySelector('#history-list');
if (historyList) initOrderHistory(historyList);
