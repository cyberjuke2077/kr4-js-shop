const productPreview = document.querySelector('#product-preview');

function openPreview(product) {
  productPreview.querySelector('#preview-title').textContent = product.title;
  productPreview.querySelector('#preview-description').textContent = product.description;
  productPreview.querySelector('#preview-photo').replaceChildren(
    createProductImage(product, 'preview__image', '340px', 'eager'),
  );
  renderProductPrice(productPreview.querySelector('#preview-price'), product);
  const link = productPreview.querySelector('#preview-link');
  link.href = getProductUrl(product);
  const availability = productPreview.querySelector('#preview-stock');
  availability.textContent = product.isAvailable ? 'В наличии' : 'Нет в наличии';
  availability.classList.toggle('stock--unavailable', !product.isAvailable);
  productPreview.querySelector('#preview-actions').replaceChildren(createProductActions(product));
  productPreview.showModal();
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-preview-product]');
  if (!button) return;
  const product = findProduct(Number(button.dataset.previewProduct));
  if (product) openPreview(product);
});

productPreview.addEventListener('click', (event) => {
  if (event.target !== productPreview) return;
  const { top, right, bottom, left } = productPreview.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
    productPreview.close();
  }
});
