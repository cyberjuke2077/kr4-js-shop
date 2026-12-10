const catalogSorters = {
  'price-asc': (first, second) => first.price - second.price,
  'price-desc': (first, second) => second.price - first.price,
  title: (first, second) => first.title.localeCompare(second.title, 'ru'),
};
const cardImageSizes = [
  '(min-width: 1248px) 286px',
  '(min-width: 1008px) calc((100vw - 104px) / 4)',
  '(min-width: 760px) calc((100vw - 86px) / 3)',
  '(min-width: 640px) calc((100vw - 68px) / 2)',
  '(min-width: 464px) calc((100vw - 52px) / 2)',
  'calc(100vw - 34px)',
].join(', ');

function normalizeSearch(value) {
  return value.trim().toLocaleLowerCase('ru').replaceAll('ё', 'е');
}

function createProductCard(product, headingTag) {
  const card = createNode('article', 'product-card');
  card.dataset.productId = product.id;
  const preview = createNode('button', 'product-card__preview');
  preview.type = 'button';
  preview.dataset.previewProduct = product.id;
  preview.setAttribute('aria-label', `Быстрый просмотр: ${product.title}`);
  preview.setAttribute('aria-haspopup', 'dialog');
  const previewLabel = createNode('span', 'product-card__preview-label', 'Быстрый просмотр');
  previewLabel.setAttribute('aria-hidden', 'true');
  previewLabel.prepend(createIcon('eye'));
  const image = createProductImage(product, 'product-card__image', cardImageSizes);
  image.id = `card-photo-${product.id}`;
  preview.setAttribute('aria-describedby', image.id);
  preview.append(image, previewLabel);

  const category = createNode('p', 'product-card__category', productCategories[product.category]);
  const heading = createNode(headingTag, 'product-card__title');
  const link = createNode('a', 'product-card__link', product.title);
  link.href = getProductUrl(product);
  heading.append(link);

  const description = createNode('p', 'product-card__description', product.description);
  const price = createNode('p', 'product-card__price');
  renderProductPrice(price, product);
  const details = createNode('div', 'product-card__details');
  details.append(category, heading, description, price, createProductActions(product));
  card.append(preview, details, createFavoriteButton(product));

  if (!product.isAvailable || product.oldPrice) {
    const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
    const badge = createNode('span', 'product-card__badge', product.isAvailable ? `Скидка ${discount}%` : 'Нет в наличии');
    badge.classList.toggle('product-card__badge--muted', !product.isAvailable);
    card.append(badge);
  }
  return card;
}

const seenCards = new Set();
const cardObserver = 'IntersectionObserver' in window ? new IntersectionObserver((entries, observer) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    target.classList.add('card-enter');
    seenCards.add(target.dataset.productId);
    observer.unobserve(target);
  }
}, { threshold: 0.06 }) : null;

function renderProductCards(grid, items, headingTag) {
  for (const card of grid.children) cardObserver?.unobserve(card);
  grid.replaceChildren(...items.map((item) => createProductCard(item, headingTag)));
  if (!cardObserver || reducedMotion.matches) return;
  for (const card of grid.children) {
    if (!seenCards.has(card.dataset.productId)) cardObserver.observe(card);
  }
}

function readCatalogPrices({ minPrice, maxPrice }) {
  const min = minPrice.valueAsNumber;
  const max = maxPrice.valueAsNumber;
  const badMin = !minPrice.validity.valid;
  const badMax = !maxPrice.validity.valid;
  const reversed = min > max;
  const feedback = document.querySelector('#catalog-price-error');
  const error = badMin || badMax ? 'Цена должна быть числом от 0 ₽.' : '';
  feedback.textContent = error || (reversed ? 'Цена «От» должна быть не выше цены «До».' : '');

  for (const [field, invalid] of [[minPrice, badMin], [maxPrice, badMax]]) {
    if (invalid || reversed) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }
  if (error || reversed) return { lower: 0, upper: Infinity };
  return { lower: Number.isNaN(min) ? 0 : min, upper: Number.isNaN(max) ? Infinity : max };
}

function renderCatalog(fields) {
  const { search, category, sort, minPrice, maxPrice, availableOnly } = fields;
  const query = normalizeSearch(search.value);
  const { lower, upper } = readCatalogPrices(fields);
  const matches = products.filter((item) => normalizeSearch(item.title).includes(query)
    && (!category.value || item.category === category.value)
    && item.price >= lower && item.price <= upper
    && (!availableOnly.checked || item.isAvailable));
  if (Object.hasOwn(catalogSorters, sort.value)) matches.sort(catalogSorters[sort.value]);

  renderProductCards(document.querySelector('#catalog-products'), matches, 'h2');
  document.querySelector('#catalog-count').textContent = `Найдено: ${matches.length} из ${products.length}`;
  document.querySelector('#catalog-empty').hidden = matches.length > 0;
  const filtersActive = search.value || category.value || sort.value || minPrice.value || maxPrice.value
    || availableOnly.checked || minPrice.validity.badInput || maxPrice.validity.badInput;
  document.querySelector('#catalog-clear').hidden = !filtersActive;
}

function initCatalog(form) {
  const { search, category, sort, minPrice, maxPrice, availableOnly } = form.elements;
  for (const [value, title] of Object.entries(productCategories)) category.append(new Option(title, value));
  const params = new URLSearchParams(location.search);
  for (const field of [search, minPrice, maxPrice]) field.value = params.get(field.name) || '';
  if (Object.hasOwn(productCategories, params.get('category'))) category.value = params.get('category');
  if (Object.hasOwn(catalogSorters, params.get('sort'))) sort.value = params.get('sort');
  availableOnly.checked = params.get('availableOnly') === 'on';

  function render() {
    renderCatalog(form.elements);
    if (location.protocol === 'file:') return;
    const url = new URL(location.href);
    for (const field of [search, category, sort, minPrice, maxPrice, availableOnly]) {
      const value = field.type === 'checkbox' && !field.checked ? '' : field.value;
      if (value) url.searchParams.set(field.name, value);
      else url.searchParams.delete(field.name);
    }
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }
  for (const field of [search, minPrice, maxPrice]) field.addEventListener('input', render);
  for (const field of [category, sort, availableOnly]) field.addEventListener('change', render);
  form.addEventListener('submit', (event) => event.preventDefault());
  function reset() {
    form.reset();
    render();
    search.focus();
  }
  document.querySelector('#catalog-reset').addEventListener('click', reset);
  document.querySelector('#catalog-clear').addEventListener('click', reset);
  renderCatalog(form.elements);
}

function renderHomeProducts(grid) {
  const featured = [9, 3, 11, 12].map(findProduct);
  renderProductCards(grid, featured, 'h3');
  document.querySelector('#hero-price').textContent = formatPrice(findProduct(10).price);
  const categories = document.querySelector('#home-categories');
  const counter = new Intl.PluralRules('ru');
  const labels = { one: 'товар', few: 'товара', many: 'товаров', other: 'товара' };
  for (const [value, title] of Object.entries(productCategories)) {
    const count = products.filter((product) => product.category === value).length;
    const link = createNode('a', 'category-link');
    link.href = `catalog.html?category=${value}`;
    const symbol = createNode('span', 'category-link__icon');
    symbol.append(createIcon(value));
    link.append(symbol, createNode('strong', 'category-link__title', title),
      createNode('small', 'category-link__count', `${count} ${labels[counter.select(count)]}`), createIcon('arrow'));
    categories.append(link);
  }
}

const catalogForm = document.querySelector('#catalog-filters');
const popularGrid = document.querySelector('#popular-products');
if (catalogForm) initCatalog(catalogForm);
if (popularGrid) renderHomeProducts(popularGrid);
