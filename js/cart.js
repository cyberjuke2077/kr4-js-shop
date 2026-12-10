const CART_KEY = 'shopproject.kr4.cart';
const MAX_QUANTITY = 99;
const PROMO_CODE = 'START10';

function readShopState() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved;
  } catch (error) {
    console.warn('Не удалось прочитать данные Порт и Пиксель.', error);
  }
  return {};
}

function readCart(saved = readShopState()) {
  const savedItems = Array.isArray(saved.items) ? saved.items : [];
  const items = [];
  for (const product of products) {
    const item = savedItems.find((entry) => entry?.id === product.id);
    if (product.isAvailable && Number.isInteger(item?.quantity) && item.quantity > 0) {
      items.push({ id: product.id, quantity: Math.min(item.quantity, MAX_QUANTITY) });
    }
  }

  return { items, promo: items.length > 0 && saved.promo === PROMO_CODE ? PROMO_CODE : '' };
}

function saveCart(cart, orders = readShopState().orders) {
  const history = Array.isArray(orders) ? orders : [];
  try {
    if (cart.items.length > 0 || history.length > 0) {
      localStorage.setItem(CART_KEY, JSON.stringify({ ...cart, orders: history }));
    } else {
      localStorage.removeItem(CART_KEY);
    }
  } catch (error) {
    console.warn('Не удалось сохранить корзину Порт и Пиксель.', error);
    return 'Не удалось сохранить корзину в этом браузере.';
  }
  window.dispatchEvent(new Event('cartchange'));
  return '';
}

function updateCartQuantity(id, nextQuantity) {
  if (!findProduct(id)?.isAvailable) return 'Товара сейчас нет в наличии.';

  const cart = readCart();
  const item = cart.items.find((entry) => entry.id === id);
  const quantity = nextQuantity(item?.quantity ?? 0);
  if (quantity > MAX_QUANTITY) return 'В корзине уже 99 единиц этого товара.';

  if (quantity <= 0) {
    cart.items = cart.items.filter((entry) => entry.id !== id);
  } else if (item) {
    item.quantity = quantity;
  } else {
    cart.items.push({ id, quantity });
  }
  if (cart.items.length === 0) cart.promo = '';
  return saveCart(cart);
}

function addCartItems(entries, { allowPartial = false } = {}) {
  const cart = readCart();
  let added = 0;
  let skipped = 0;
  for (const { id, quantity } of entries) {
    const product = findProduct(id);
    const existing = cart.items.find((item) => item.id === id);
    const room = product?.isAvailable ? MAX_QUANTITY - (existing?.quantity ?? 0) : 0;
    const accepted = Math.min(quantity, room);
    if (accepted < quantity && !allowPartial) {
      const error = product?.isAvailable
        ? `В корзине может быть до ${MAX_QUANTITY} единиц товара «${product.title}».`
        : 'Один из товаров закончился.';
      return { added: 0, skipped: 0, error };
    }

    skipped += quantity - accepted;
    if (accepted === 0) continue;
    if (existing) existing.quantity += accepted;
    else cart.items.push({ id, quantity: accepted });
    added += accepted;
  }
  if (added === 0) return { added, skipped, error: 'Доступных позиций для добавления нет.' };

  const error = saveCart(cart);
  return error ? { added: 0, skipped: 0, error } : { added, skipped, error: '' };
}

function applyCartPromo(value) {
  const code = value.trim().toUpperCase();
  if (!code) return 'Введи промокод.';
  if (code !== PROMO_CODE) return 'Такого промокода нет.';
  const cart = readCart();
  if (cart.items.length === 0) return 'Сначала добавь товар в корзину.';
  return saveCart({ ...cart, promo: code });
}

function clearCartPromo() {
  return saveCart({ ...readCart(), promo: '' });
}

function getCartLines(cart) {
  return cart.items.map(({ id, quantity }) => {
    const product = findProduct(id);
    return { product, quantity, lineTotal: product.price * quantity };
  });
}

function getCartTotals(cart) {
  const subtotal = getCartLines(cart).reduce((sum, line) => sum + line.lineTotal, 0);
  const discount = cart.promo ? Math.round(subtotal / 10) : 0;
  const quantity = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  return { subtotal, discount, total: subtotal - discount, quantity };
}

function watchCart(render) {
  const update = () => render(readCart());
  update();
  window.addEventListener('cartchange', update);
  window.addEventListener('storage', (event) => {
    if (event.key === CART_KEY || event.key === null) update();
  });
}
