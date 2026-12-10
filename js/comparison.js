const COMPARISON_KEY = 'shopproject.kr4.comparison';
const MAX_COMPARISON_PRODUCTS = 3;
const comparisonTable = document.querySelector('#comparison-table');
const comparisonCount = document.querySelector('[data-compare-count]');

function readComparison() {
  try {
    const saved = JSON.parse(localStorage.getItem(COMPARISON_KEY));
    if (Array.isArray(saved)) {
      return [...new Set(saved.filter((id) => findProduct(id)))].slice(0, MAX_COMPARISON_PRODUCTS);
    }
  } catch (error) {
    console.warn('Не удалось прочитать список сравнения Порт и Пиксель.', error);
  }
  return [];
}

function saveComparison(ids) {
  try {
    if (ids.length > 0) localStorage.setItem(COMPARISON_KEY, JSON.stringify(ids));
    else localStorage.removeItem(COMPARISON_KEY);
  } catch (error) {
    console.warn('Не удалось сохранить список сравнения Порт и Пиксель.', error);
    return 'Не удалось сохранить список сравнения.';
  }
  renderComparison(ids);
  return '';
}

function createComparisonButton(product) {
  const button = createNode('button', 'button button--secondary compare-toggle');
  button.type = 'button';
  button.dataset.compareId = product.id;
  button.setAttribute('aria-pressed', String(readComparison().includes(product.id)));
  button.setAttribute('aria-label', `Сравнить: ${product.title}`);
  button.title = 'Сравнить';
  button.append(createIcon('compare'), createNode('span', 'compare-toggle__label', 'Сравнить'));
  return button;
}

function createComparisonProduct(product) {
  const cell = createNode('th', 'comparison-table__product');
  cell.scope = 'col';
  const image = createProductImage(product, 'comparison-table__image', '256px');
  const link = createNode('a', 'comparison-table__link', product.title);
  link.href = getProductUrl(product);
  const remove = createNode('button', 'text-button', 'Убрать');
  remove.type = 'button';
  remove.dataset.compareId = product.id;
  remove.dataset.compareRemove = '';
  remove.setAttribute('aria-label', `Убрать из сравнения: ${product.title}`);
  cell.append(image, link, createProductActions(product, { compare: false }), remove);
  return cell;
}

function createComparisonTableHead(items) {
  const head = createNode('thead');
  const row = createNode('tr');
  const label = createNode('th', 'comparison-table__label', 'Характеристика');
  label.scope = 'col';
  row.append(label, ...items.map(createComparisonProduct));
  head.append(row);
  return head;
}

function createComparisonTableBody(items) {
  const specs = items.map((item) => new Map(item.specs));
  const labels = new Set(specs.flatMap((entries) => [...entries.keys()]));
  const values = [
    ['Цена', items.map((item) => formatPrice(item.price))],
    ['Категория', items.map((item) => productCategories[item.category])],
    ['Наличие', items.map(getProductStatus)],
    ...[...labels].map((label) => [label, specs.map((entries) => entries.get(label) ?? '-')]),
  ];

  const body = createNode('tbody');
  for (const [label, cells] of values) {
    const row = createNode('tr');
    const heading = createNode('th', 'comparison-table__label', label);
    heading.scope = 'row';
    row.append(heading, ...cells.map((value) => createNode('td', '', value)));
    body.append(row);
  }
  return body;
}

function renderComparisonPage(ids) {
  const note = document.querySelector('#comparison-note');
  const empty = document.querySelector('#comparison-empty');
  const region = document.querySelector('#comparison-table-wrap');
  const focused = comparisonTable.contains(document.activeElement)
    ? document.activeElement.closest('[data-compare-remove]')
    : null;
  const hasItems = ids.length > 0;
  region.hidden = !hasItems;
  empty.hidden = hasItems;
  note.hidden = !hasItems;
  comparisonTable.dataset.products = ids.length;

  const items = ids.map(findProduct);
  note.textContent = ids.length === 1 ? 'Добавь ещё один товар для сравнения.' : `Выбрано: ${ids.length} из ${MAX_COMPARISON_PRODUCTS}`;
  if (hasItems) comparisonTable.replaceChildren(createComparisonTableHead(items), createComparisonTableBody(items));
  else comparisonTable.replaceChildren();

  if (focused) {
    const same = comparisonTable.querySelector(`[data-compare-remove][data-compare-id="${focused.dataset.compareId}"]`);
    const next = same || comparisonTable.querySelector('[data-compare-remove]') || empty.querySelector('a');
    next.focus({ preventScroll: true });
  }
}

function renderComparison(ids) {
  comparisonCount.hidden = ids.length === 0;
  updateCounter(comparisonCount, ids.length);
  for (const button of document.querySelectorAll('.compare-toggle')) {
    button.setAttribute('aria-pressed', String(ids.includes(Number(button.dataset.compareId))));
  }
  if (comparisonTable) renderComparisonPage(ids);
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-compare-id]');
  if (!button) return;
  const id = Number(button.dataset.compareId);
  if (!findProduct(id)) return;
  const ids = readComparison();
  const selected = ids.includes(id);
  const remove = button.hasAttribute('data-compare-remove');
  if (remove && !selected) return;

  const feedback = button.closest('[data-product-actions]')?.querySelector('[role="status"]')
    || document.querySelector('#comparison-feedback');
  const next = selected ? ids.filter((entry) => entry !== id) : [...ids, id];
  const error = next.length > MAX_COMPARISON_PRODUCTS
    ? 'Можно сравнить до трёх товаров.'
    : saveComparison(next);
  if (!error && !remove) pulse(button.querySelector('.shop-icon'));
  feedback.textContent = error || (selected ? 'Товар убран из сравнения.' : 'Добавлено к сравнению.');
  feedback.classList.toggle('form-message--error', Boolean(error));
});

window.addEventListener('storage', (event) => {
  if (event.key === COMPARISON_KEY || event.key === null) renderComparison(readComparison());
});
renderComparison(readComparison());
