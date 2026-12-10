function renderProductPage(product) {
  document.title = `${product.title} - ShopProject`;
  document.querySelector('#product-crumb').textContent = product.title;
  document.querySelector('#product-title').textContent = product.title;
  document.querySelector('#product-category').textContent = productCategories[product.category];
  document.querySelector('#product-description').textContent = product.description;
  renderProductPrice(document.querySelector('#product-price'), product);
  const stock = document.querySelector('#product-stock');
  stock.textContent = product.isAvailable ? 'В наличии' : 'Нет в наличии';
  stock.classList.toggle('stock--unavailable', !product.isAvailable);

  const photo = document.querySelector('#product-photo');
  photo.append(createProductImage(product, 'product-details__image', '(min-width: 760px) 47vw, 95vw', 'eager'));
  document.querySelector('#product-actions').append(createProductActions(product));
  const specs = document.querySelector('#product-specs');
  for (const [label, value] of product.specs) {
    const row = createNode('div', 'product-details__row');
    row.append(createNode('dt', '', label), createNode('dd', '', value));
    specs.append(row);
  }
  document.querySelector('#product-details').hidden = false;
}

const selectedId = new URLSearchParams(location.search).get('id');
const selectedProduct = selectedId === null ? products[0] : findProduct(Number(selectedId));
if (selectedProduct) {
  renderProductPage(selectedProduct);
} else {
  document.title = 'Товар не найден - ShopProject';
  document.querySelector('#product-missing').hidden = false;
}
