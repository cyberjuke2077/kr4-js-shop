const detailImageSizes = [
  '(min-width: 1248px) 587px',
  '(min-width: 760px) calc((100vw - 75px) / 2)',
  '(min-width: 640px) calc(100vw - 48px)',
  'calc(100vw - 32px)',
].join(', ');

function renderProductPage(product) {
  document.title = `${product.title} - Порт и Пиксель`;
  document.querySelector('#product-crumb').textContent = product.title;
  document.querySelector('#product-title').textContent = product.title;
  document.querySelector('#product-category').textContent = productCategories[product.category];
  document.querySelector('#product-description').textContent = product.description;
  renderProductPrice(document.querySelector('#product-price'), product);
  const stock = document.querySelector('#product-stock');
  stock.textContent = getProductStatus(product);
  stock.classList.toggle('stock--unavailable', !product.isAvailable);

  const photo = document.querySelector('#product-photo');
  photo.append(createProductImage(product, 'product-details__image', detailImageSizes, 'eager'));
  document.querySelector('#product-actions').append(createProductActions(product, { favorite: true }));
  const specs = document.querySelector('#product-specs');
  for (const [label, value] of product.specs) {
    const row = createNode('tr');
    const heading = createNode('th', '', label);
    heading.scope = 'row';
    row.append(heading, createNode('td', '', value));
    specs.append(row);
  }
  document.querySelector('#product-details').hidden = false;
}

const selectedId = new URLSearchParams(location.search).get('id');
const selectedProduct = selectedId === null ? products[0] : findProduct(Number(selectedId));
if (selectedProduct) {
  renderProductPage(selectedProduct);
} else {
  document.title = 'Товар не найден - Порт и Пиксель';
  document.querySelector('#product-missing').hidden = false;
}
