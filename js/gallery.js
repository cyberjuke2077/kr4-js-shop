const detailImageSizes = [
  '(min-width: 1248px) 587px',
  '(min-width: 760px) calc((100vw - 75px) / 2)',
  '(min-width: 640px) calc(100vw - 48px)',
  'calc(100vw - 32px)',
].join(', ');

function bindPhotoOptions(group, photos, select) {
  if (photos.length < 2) return;
  group.hidden = false;
  photos.forEach((photo, index) => {
    const button = createNode('button', 'photo-option', photo.label);
    button.type = 'button';
    button.addEventListener('click', () => select(index));
    group.append(button);
  });
}

function setViewerZoom(stage, toggle, zoomed) {
  toggle.setAttribute('aria-pressed', String(zoomed));
  stage.classList.toggle('is-zoomed', zoomed);
  stage.tabIndex = zoomed ? 0 : -1;
  stage.scrollLeft = zoomed ? (stage.scrollWidth - stage.clientWidth) / 2 : 0;
  stage.scrollTop = zoomed ? (stage.scrollHeight - stage.clientHeight) / 2 : 0;
  if (zoomed) stage.focus({ preventScroll: true });
}

function initProductGallery(product) {
  const photos = [{ ...product, label: 'Вид товара' }, ...(product.gallery || [])];
  const viewer = document.querySelector('#photo-viewer');
  const stage = document.querySelector('#viewer-stage');
  const zoom = document.querySelector('#viewer-zoom');
  const groups = document.querySelectorAll('#product-photo .photo-options, #photo-viewer .photo-options');
  let current = 0;

  function showFullSize() {
    stage.replaceChildren(createProductImage(photos[current], '', '1000px', 'eager'));
    setViewerZoom(stage, zoom, false);
  }

  function select(index) {
    current = index;
    document.querySelector('#product-main-image').replaceChildren(
      createProductImage(photos[index], 'product-details__image', detailImageSizes, 'eager'),
    );
    for (const group of groups) {
      Array.from(group.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    }
    if (viewer.open) showFullSize();
  }

  for (const group of groups) bindPhotoOptions(group, photos, select);
  document.querySelector('#photo-viewer-title').textContent = product.title;
  document.querySelector('#gallery-open').addEventListener('click', () => {
    viewer.showModal();
    showFullSize();
  });
  zoom.addEventListener('click', () => setViewerZoom(stage, zoom, zoom.getAttribute('aria-pressed') === 'false'));
  dismissOnBackdrop(viewer);
  select(0);
}
