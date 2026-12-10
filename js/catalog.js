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
  const preview = createNode('button', 'product-card__preview');
  preview.type = 'button';
  preview.dataset.previewProduct = product.id;
  preview.setAttribute('aria-label', `Быстрый просмотр: ${product.title}`);
  preview.setAttribute('aria-haspopup', 'dialog');
  const previewLabel = createNode('span', 'product-card__preview-label', 'Быстрый просмотр');
  previewLabel.setAttribute('aria-hidden', 'true');
  preview.append(createProductImage(product, 'product-card__image', cardImageSizes), previewLabel);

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
  card.append(preview, details);

  if (!product.isAvailable || product.oldPrice) {
    const badge = createNode('span', 'product-card__badge', product.isAvailable ? 'Скидка' : 'Нет в наличии');
    badge.classList.toggle('product-card__badge--muted', !product.isAvailable);
    card.append(badge);
  }
  return card;
}

function initCatalog(form) {
  const search = form.querySelector('#catalog-search');
  const category = form.querySelector('#catalog-category');
  const sort = form.querySelector('#catalog-sort');
  const grid = document.querySelector('#catalog-products');
  const count = document.querySelector('#catalog-count');
  const empty = document.querySelector('#catalog-empty');
  const reset = document.querySelector('#catalog-reset');

  for (const [value, title] of Object.entries(productCategories)) {
    category.append(new Option(title, value));
  }
  const chosenCategory = new URLSearchParams(location.search).get('category');
  if (Object.hasOwn(productCategories, chosenCategory)) category.value = chosenCategory;

  function render() {
    const query = normalizeSearch(search.value);
    const matches = products.filter((item) => normalizeSearch(item.title).includes(query)
      && (!category.value || item.category === category.value));
    if (Object.hasOwn(catalogSorters, sort.value)) matches.sort(catalogSorters[sort.value]);
    grid.replaceChildren(...matches.map((product) => createProductCard(product, 'h2')));
    count.textContent = `Найдено: ${matches.length} из ${products.length}`;
    empty.hidden = matches.length > 0;
  }

  search.addEventListener('input', render);
  category.addEventListener('change', render);
  sort.addEventListener('change', render);
  form.addEventListener('submit', (event) => event.preventDefault());
  reset.addEventListener('click', () => {
    form.reset();
    render();
    search.focus();
  });
  render();
}

function renderHomeProducts(grid) {
  const featured = [2, 3, 5, 8].map(findProduct);
  grid.append(...featured.map((product) => createProductCard(product, 'h3')));
  const categories = document.querySelector('#home-categories');
  for (const [value, title] of Object.entries(productCategories)) {
    const link = createNode('a', 'category-link', title);
    link.href = `catalog.html?category=${value}`;
    categories.append(link);
  }
}

const catalogForm = document.querySelector('#catalog-filters');
const popularGrid = document.querySelector('#popular-products');
if (catalogForm) initCatalog(catalogForm);
if (popularGrid) renderHomeProducts(popularGrid);
