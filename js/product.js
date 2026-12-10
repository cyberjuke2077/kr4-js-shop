function renderRelatedProducts(product) {
  const related = products.filter((item) => item.category === product.category
    && item.id !== product.id && item.isAvailable);
  if (!related.length) return;
  const list = document.querySelector('#related-list');
  for (const item of related) {
    const row = createNode('li', 'related-item');
    const image = createProductImage(item, 'related-item__image', '96px');
    const link = createNode('a', 'related-item__title', item.title);
    link.href = getProductUrl(item);
    const info = createNode('div');
    info.append(link, createNode('strong', 'related-item__price', formatPrice(item.price)));
    row.append(image, info, createIcon('arrow'));
    list.append(row);
  }
  document.querySelector('#related-catalog').href = `catalog.html?category=${product.category}`;
  document.querySelector('#related-products').hidden = false;
}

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

  initProductGallery(product);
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
  renderRelatedProducts(product);
}

const selectedId = new URLSearchParams(location.search).get('id');
const selectedProduct = selectedId === null ? products[0] : findProduct(Number(selectedId));
if (selectedProduct) {
  renderProductPage(selectedProduct);
} else {
  document.title = 'Товар не найден - Порт и Пиксель';
  document.querySelector('#product-missing').hidden = false;
}
