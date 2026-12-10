const russianPhone = /^(?:\+7|7|8)[ -]?(?:\(\d{3}\)|\d{3})[ -]?\d{3}[ -]?\d{2}[ -]?\d{2}$/;
const emailWithDomain = /^[^\s@]+@[^\s@]+\.[^\s@.]+$/u;

function validateField(field) {
  const value = field.value.trim();
  let valid = field.checkValidity();
  if (field.name === 'name') valid = valid && value.length >= 2;
  if (field.name === 'email') valid = valid && emailWithDomain.test(value);
  if (field.name === 'phone') valid = valid && russianPhone.test(value);

  if (valid) field.removeAttribute('aria-invalid');
  else field.setAttribute('aria-invalid', 'true');
  document.getElementById(`${field.id}-error`).textContent = valid ? '' : field.dataset.error;
  return valid;
}

function completeOrder(form, success, feedback) {
  const name = form.elements.namedItem('name').value.trim();
  const { quantity, total } = getCartTotals(readCart());
  if (quantity > 0) {
    const error = saveCart({ items: [], promo: '' });
    if (error) {
      feedback.textContent = error;
      return;
    }
  }

  const orderTotal = quantity ? ` Сумма заявки ${formatPrice(total)}.` : '';
  form.reset();
  success.textContent = `${name}, заявка подготовлена.${orderTotal}`;
  success.hidden = false;
  success.focus();
}

function initOrderForm(form) {
  const fields = [...form.querySelectorAll('[data-error]')];
  const success = document.querySelector('#order-success');
  const feedback = document.querySelector('#order-error');
  document.querySelector('#order-submit').disabled = false;

  form.addEventListener('input', (event) => {
    success.hidden = true;
    feedback.textContent = '';
    if (event.target.hasAttribute('aria-invalid')) validateField(event.target);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    feedback.textContent = '';
    success.hidden = true;
    const invalid = fields.filter((field) => !validateField(field));
    if (invalid.length > 0) {
      invalid[0].focus();
      return;
    }
    completeOrder(form, success, feedback);
  });
}

const orderForm = document.querySelector('#order-form');
if (orderForm) initOrderForm(orderForm);
