function renderBundleChoices(container) {
  for (const [kind, title] of Object.entries(productKinds)) {
    const label = createNode('label', 'choice-tile');
    const checkbox = createNode('input');
    checkbox.type = 'checkbox';
    checkbox.name = 'bundle-kind';
    checkbox.value = kind;
    label.append(checkbox, createNode('span', '', title));
    container.append(label);
  }
}

function readBundleSelection(form) {
  const budgetField = form.elements.namedItem('budget');
  const budget = budgetField.valueAsNumber;
  const kinds = new FormData(form).getAll('bundle-kind');
  const budgetValid = Number.isSafeInteger(budget) && budget > 0;
  if (budgetValid) budgetField.removeAttribute('aria-invalid');
  else budgetField.setAttribute('aria-invalid', 'true');
  document.querySelector('#bundle-budget-error').textContent = budgetValid ? '' : 'Укажи бюджет целым числом от 1 ₽.';
  document.querySelector('#bundle-kinds-error').textContent = kinds.length > 0 ? '' : 'Выбери хотя бы одну позицию.';
  if (!budgetValid) budgetField.focus();
  else if (kinds.length === 0) form.querySelector('input[type="checkbox"]').focus();
  if (!budgetValid || kinds.length === 0) return null;
  return { budget, kinds };
}

function chooseBundle({ budget, kinds }) {
  const items = [];
  for (const kind of kinds) {
    const choices = products.filter((product) => product.kind === kind && product.isAvailable);
    choices.sort((first, second) => first.price - second.price);
    if (choices.length === 0) return { error: `Пока нет в наличии: ${productKinds[kind]}.` };
    items.push(choices[0]);
  }

  const total = items.reduce((sum, product) => sum + product.price, 0);
  if (total > budget) {
    return { error: `На выбранные позиции нужно минимум ${formatPrice(total)}.` };
  }
  return { items, total, budget };
}

function renderBundleResult(result) {
  const summary = document.querySelector('#bundle-summary');
  const status = document.querySelector('#bundle-status');
  const feedback = document.querySelector('#bundle-add-feedback');
  summary.hidden = !result?.items;
  status.textContent = result?.error || '';
  feedback.textContent = '';
  if (!result?.items) return;

  const rows = result.items.map((product) => {
    const row = createNode('li', 'bundle-item');
    const image = createProductImage(product, 'bundle-item__image', '72px');
    const title = createNode('a', 'bundle-item__title', product.title);
    title.href = getProductUrl(product);
    row.append(image, title, createNode('strong', 'bundle-item__price', formatPrice(product.price)));
    return row;
  });
  document.querySelector('#bundle-items').replaceChildren(...rows);
  document.querySelector('#bundle-total').textContent = formatPrice(result.total);
  document.querySelector('#bundle-balance').textContent = formatPrice(result.budget - result.total);
}

function initBundle(form) {
  renderBundleChoices(document.querySelector('#bundle-kinds'));
  document.querySelector('#bundle-submit').disabled = false;
  let result = null;
  form.addEventListener('input', () => {
    result = null;
    form.elements.namedItem('budget').removeAttribute('aria-invalid');
    document.querySelector('#bundle-budget-error').textContent = '';
    document.querySelector('#bundle-kinds-error').textContent = '';
    renderBundleResult(null);
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const selection = readBundleSelection(form);
    result = selection ? chooseBundle(selection) : null;
    renderBundleResult(result);
  });
  document.querySelector('#bundle-add').addEventListener('click', () => {
    if (!result?.items) return;
    const { error } = addCartItems(result.items.map((product) => ({ id: product.id, quantity: 1 })));
    const feedback = document.querySelector('#bundle-add-feedback');
    feedback.textContent = error || 'Комплект добавлен в корзину.';
    feedback.classList.toggle('form-message--error', Boolean(error));
  });
}

const bundleForm = document.querySelector('#bundle-form');
if (bundleForm) initBundle(bundleForm);
