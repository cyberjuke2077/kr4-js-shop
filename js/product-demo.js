function calculateDiscount(price, discountPercent) {
  return Math.round(price * discountPercent) / 100;
}

function calculateFinalPrice(price, discountPercent) {
  return Math.round((price - calculateDiscount(price, discountPercent)) * 100) / 100;
}

function createProductSummary(product, finalPrice, discountLabel) {
  return `${product.title} - ${formatPrice(finalPrice)} (скидка ${discountLabel}). ${getProductStatus(product)}.`;
}

function showProductCalculations(product) {
  const { price, oldPrice } = product;
  const discountPercent = (oldPrice - price) * 100 / oldPrice;
  const discountLabel = new Intl.NumberFormat('ru-RU', {
    style: 'percent',
    maximumFractionDigits: 2,
  }).format(discountPercent / 100);
  const finalPrice = calculateFinalPrice(oldPrice, discountPercent);

  console.group('ПР №15 - расчёт цены товара');
  console.table({
    'Товар': product.title,
    'Исходная цена': formatPrice(oldPrice),
    'Скидка': discountLabel,
    'Сумма скидки': formatPrice(calculateDiscount(oldPrice, discountPercent)),
    'Цена со скидкой': formatPrice(finalPrice),
    'Статус': getProductStatus(product),
  });
  console.log(createProductSummary(product, finalPrice, discountLabel));
  console.groupEnd();
}

const demoProduct = products.find((product) => product.isAvailable && product.oldPrice > product.price);
if (demoProduct) showProductCalculations(demoProduct);
